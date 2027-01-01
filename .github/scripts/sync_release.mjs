import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const repoSlug = process.env.GITHUB_REPOSITORY || 'hdrejaul/rdf-library';
const tag = process.env.RELEASE_TAG || 'v1.0.0';
const token = process.env.GITHUB_TOKEN || '';

const KNOWN_BRANDS = new Map([
  ['tp-link', 'TP-Link'],
  ['tplink', 'TP-Link'],
  ['tenda', 'Tenda'],
  ['d-link', 'D-Link'],
  ['dlink', 'D-Link'],
  ['huawei', 'Huawei'],
  ['fiberhome', 'FiberHome'],
  ['kasda', 'Kasda'],
  ['sagemcom', 'Sagemcom'],
  ['mercusys', 'Mercusys'],
  ['netis', 'Netis'],
  ['netgear', 'Netgear'],
  ['linksys', 'Linksys'],
  ['totolink', 'TOTOLINK'],
  ['zyxel', 'ZyXEL'],
  ['technicolor', 'Technicolor'],
  ['digisol', 'Digisol'],
  ['iball', 'iBall'],
  ['mikrotik', 'MikroTik'],
  ['ubiquiti', 'Ubiquiti'],
  ['ubnt', 'Ubiquiti'],
  ['asus', 'ASUS'],
  ['xiaomi', 'Xiaomi'],
  ['mi', 'Xiaomi'],
  ['cudy', 'Cudy'],
  ['ruijie', 'Ruijie'],
  ['reyee', 'Reyee'],
  ['cisco', 'Cisco'],
  ['zte', 'ZTE'],
  ['bdcom', 'BDCOM'],
  ['vsol', 'VSOL'],
  ['v-sol', 'VSOL'],
  ['dbc', 'DBC'],
  ['syrotech', 'Syrotech'],
  ['b-link', 'B-Link'],
  ['blink', 'B-Link'],
  ['toto', 'TOTOLINK'],
  ['edimax', 'Edimax'],
  ['belkin', 'Belkin'],
]);

const MODEL_PREFIX_RULES = [
  [/^(TL-)?(WR|WA|MR|TD-W|EC|EX|XC|RE|ARCHER)/i, 'TP-Link'],
  [/^(C6|C20|C50|C5|C7|C8|AX\d)/i, 'TP-Link'],
  [/^(F3|F6|F9|AC\d|N3|N301|D301|W150|FH\d|TX\d|RX\d)/i, 'Tenda'],
  [/^(DIR-|DSL-|DAP-|R15)/i, 'D-Link'],
  [/^(HG\d|EG\d|DG\d|WS\d)/i, 'Huawei'],
  [/^(AN1020|AN5506)/i, 'FiberHome'],
  [/^(KW\d)/i, 'Kasda'],
  [/^(Fast\d)/i, 'Sagemcom'],
  [/^(MW\d|ME\d)/i, 'Mercusys'],
  [/^(WF\d)/i, 'Netis'],
  [/^(JWNR|WNR|R6|R7)/i, 'Netgear'],
  [/^(WAG|WRT|EA\d)/i, 'Linksys'],
  [/^(DEL\d|EMG|VMG|PMG)/i, 'ZyXEL'],
  [/^(N300RT|N200RE|N150RT|A\d{3,4})/i, 'TOTOLINK'],
];

const CHIP_MAP = {
  1: '25Q80 / 8Mbit SPI NOR (3.3V)',
  2: '25Q16 / 16Mbit SPI NOR (3.3V)',
  4: '25Q32 / 32Mbit SPI NOR (3.3V)',
  8: '25Q64 / 64Mbit SPI NOR (3.3V)',
  16: '25Q128 / 128Mbit SPI NOR (3.3V)',
};

export function classifyFileName(fileName) {
  let stem = fileName.replace(/\.bin$/i, '');
  // Strip trailing _dump_4MB / _4MB / _dump / _NAND etc.
  stem = stem
    .replace(/[_.-]dump([_.-]\d+MB)?([_.-]NAND)?$/i, '')
    .replace(/[_.-]\d+MB([_.-]NAND)?$/i, '')
    .replace(/[_.-]NAND$/i, '')
    .replace(/^[-_.\s]+|[-_.\s]+$/g, '');

  let brand = null;
  let folder = stem;

  // 1. Check explicit known brand prefix separated by _, ., space, or -
  const brandSepMatch = stem.match(/^([A-Za-z][A-Za-z0-9-]*?)[_.\s-]+(.+)$/);
  if (brandSepMatch) {
    const candidate = brandSepMatch[1];
    const rest = brandSepMatch[2];
    const firstKey = candidate.toLowerCase();
    // Handle multi-part hyphenated brands like TP-Link or D-Link first
    const hyphenMatch = stem.match(/^(tp-link|d-link|v-sol|b-link)[_.\s-]+(.+)$/i);
    if (hyphenMatch) {
      brand = KNOWN_BRANDS.get(hyphenMatch[1].toLowerCase());
      folder = hyphenMatch[2];
    } else if (KNOWN_BRANDS.has(firstKey)) {
      brand = KNOWN_BRANDS.get(firstKey);
      folder = rest;
    } else if (/_dump_/i.test(fileName) && /^[A-Za-z][A-Za-z0-9]{1,15}$/.test(candidate)) {
      brand = candidate;
      folder = rest;
    }
  }

  // 2. Fall back to model prefix rules
  if (!brand) {
    for (const [re, b] of MODEL_PREFIX_RULES) {
      if (re.test(stem)) {
        brand = b;
        folder = stem;
        break;
      }
    }
  }

  // 3. Safe fallback
  if (!brand) {
    brand = 'Other';
    folder = stem || fileName.replace(/\.bin$/i, '');
  }

  // Sanitize path segments
  brand = brand.replace(/[\\/:*?"<>|]/g, '-');
  folder = folder.replace(/[\\/:*?"<>|]/g, '-') || 'General';
  return { brand, folder, relPath: `${brand}/${folder}/${fileName}` };
}

function ghRequest(urlStr, accept = 'application/vnd.github+json') {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const headers = {
      'User-Agent': 'rdf-library-sync-action',
      'Accept': accept,
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const req = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: 'GET', headers }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(ghRequest(res.headers.location, accept));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

function streamSha256(urlStr) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const req = https.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'GET',
      headers: {
        'User-Agent': 'rdf-library-sync-action',
        'Accept': 'application/octet-stream',
        ...(token && u.hostname === 'api.github.com' ? { Authorization: `Bearer ${token}` } : {}),
      },
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(streamSha256(res.headers.location));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`Download failed HTTP ${res.statusCode}`));
      }
      const hash = crypto.createHash('sha256');
      res.on('data', (c) => hash.update(c));
      res.on('end', () => resolve(hash.digest('hex')));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function main() {
  const [owner, repo] = repoSlug.split('/');
  const relRes = await ghRequest(`https://api.github.com/repos/${owner}/${repo}/releases/tags/${tag}`);
  if (relRes.status !== 200) throw new Error(`Failed to fetch release ${tag}: HTTP ${relRes.status}`);
  const release = JSON.parse(relRes.body.toString('utf8'));

  // Fetch all assets (paginated)
  const assets = [];
  for (let page = 1; page <= 20; page++) {
    const aRes = await ghRequest(`https://api.github.com/repos/${owner}/${repo}/releases/${release.id}/assets?per_page=100&page=${page}`);
    if (aRes.status !== 200) throw new Error(`Failed to list assets: HTTP ${aRes.status}`);
    const batch = JSON.parse(aRes.body.toString('utf8'));
    if (!Array.isArray(batch) || batch.length === 0) break;
    assets.push(...batch.filter((a) => a.state === 'uploaded' && /\.bin$/i.test(a.name)));
    if (batch.length < 100) break;
  }

  const dumpsPath = path.join(repoRoot, 'dumps.json');
  const existingData = JSON.parse(fs.readFileSync(dumpsPath, 'utf8'));
  const existingByFile = new Map(existingData.items.map((it) => [it.file, it]));
  const existingBySha = new Map(existingData.items.map((it) => [it.sha256, it]));
  const assetNames = new Set(assets.map((a) => a.name));

  const nextItems = [];
  let added = 0;
  let kept = 0;
  let removed = 0;

  for (const prev of existingData.items) {
    if (!assetNames.has(prev.file)) {
      console.log(`REMOVED (deleted from release): ${prev.file}`);
      removed++;
    }
  }

  for (const asset of assets) {
    const prev = existingByFile.get(asset.name);
    if (prev && prev.sizeBytes === asset.size) {
      nextItems.push(prev);
      kept++;
      continue;
    }

    // New or updated asset
    let sha256 = '';
    if (asset.digest && /^sha256:[0-9a-f]{64}$/i.test(asset.digest)) {
      sha256 = asset.digest.slice(7).toLowerCase();
    } else {
      console.log(`Computing SHA-256 via download for: ${asset.name}`);
      sha256 = await streamSha256(asset.url);
    }

    const { brand, folder, relPath } = classifyFileName(asset.name);
    const sizeMB = Number((asset.size / 1048576).toFixed(2));
    const isNand = /nand/i.test(asset.name) || sizeMB > 16;
    const ch341a = !isNand;
    const roundedMB = Math.round(sizeMB);
    const ch341aChip = isNand ? 'NAND+OOB Flash' : (CHIP_MAP[roundedMB] || 'SPI NOR 25xx');
    const ch341aNote = isNand
      ? 'CH341A সাপোর্ট করে না — RT809H, XGecu T48/T56 বা TNM5000 লাগবে'
      : `CH341A সাপোর্ট করে (${ch341aChip}; চিপ ১.৮V হলে অ্যাডাপ্টার লাগবে)`;

    const dupOf = existingBySha.get(sha256);
    const entry = {
      brand,
      folder,
      file: asset.name,
      relPath,
      type: isNand ? `NAND Dump (${sizeMB}MB)` : `SPI Dump (${sizeMB}MB)`,
      sizeBytes: asset.size,
      sizeMB,
      passwordStatus: 'Auto-synced from Release (verify before flashing)',
      note: dupOf
        ? `WARNING: Exact SHA-256 duplicate of ${dupOf.relPath} — safe to remove duplicate from Release ${tag}`
        : `Auto-indexed from GitHub Release ${tag} — verify model/version & clean any owner config before flashing`,
      sha256,
      isDonorArt: /donorART/i.test(asset.name),
      isCleaned: false,
      isWarning: Boolean(dupOf),
      isNand,
      ch341a,
      ch341aChip,
      ch341aNote,
    };

    console.log(`ADDED: ${asset.name} -> ${relPath} (${sizeMB} MB, sha=${sha256.slice(0, 12)})`);
    nextItems.push(entry);
    added++;
  }

  if (added === 0 && removed === 0) {
    console.log(`NO CHANGES: ${kept} files already in sync.`);
    return;
  }

  nextItems.sort((a, b) => a.relPath.localeCompare(b.relPath, undefined, { numeric: true, sensitivity: 'base' }));

  const totalBytes = nextItems.reduce((s, i) => s + i.sizeBytes, 0);
  const chOk = nextItems.filter((i) => i.ch341a).length;

  const updatedPayload = {
    releaseTag: tag,
    defaultOwner: owner,
    defaultRepo: repo,
    generatedAt: new Date().toISOString().slice(0, 10),
    totalFiles: nextItems.length,
    totalBytes,
    totalMB: Number((totalBytes / 1048576).toFixed(2)),
    brandCount: new Set(nextItems.map((i) => i.brand)).size,
    ch341aSupported: chOk,
    ch341aUnsupported: nextItems.length - chOk,
    items: nextItems,
  };

  fs.writeFileSync(dumpsPath, JSON.stringify(updatedPayload, null, 2) + '\n', 'utf8');

  const csvHeader = 'brand,model_folder,file_name,relative_path,type,size_bytes,size_mb,password_status,verification_note,sha256';
  const csvRows = [csvHeader, ...nextItems.map((i) => [
    i.brand, i.folder, i.file, i.relPath, i.type, i.sizeBytes, i.sizeMB.toFixed(2), i.passwordStatus, i.note, i.sha256,
  ].map(csvCell).join(','))];
  fs.writeFileSync(path.join(repoRoot, 'manifest.csv'), '\uFEFF' + csvRows.join('\r\n') + '\r\n', 'utf8');

  const shaLines = nextItems.map((i) => `${i.sha256}  ${i.relPath}`);
  fs.writeFileSync(path.join(repoRoot, 'SHA256SUMS.txt'), shaLines.join('\n') + '\n', 'utf8');

  console.log(`SYNC COMPLETE: total=${nextItems.length} kept=${kept} added=${added} removed=${removed} totalMB=${updatedPayload.totalMB}`);
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
