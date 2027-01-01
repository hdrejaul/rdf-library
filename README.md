# রাউটার ডাম্প লাইব্রেরি (১০০% ফুল SPI/NAND ডাম্প — ব্র্যান্ড ও ভার্সন অনুযায়ী সাজানো)

- **মোট ফাইল:** **63টি** ইউনিক পূর্ণাঙ্গ ডাম্প `.bin` ফাইল (**970.00 MB**)
  - **কোনো ওয়েব-আপডেট / `up_boot` / `.zip` / `.rar` নেই — সবগুলোই পূর্ণাঙ্গ চিপ-সাইজ SPI/NAND ডাম্প!**
- **মোট মূল ফোল্ডার:** **17টি** (৭টি মাল্টি-মডেল ব্র্যান্ড ফোল্ডার + ১০টি সিঙ্গেল-মডেল ফ্ল্যাট ফোল্ডার)
- **Windows Defender স্ক্যান:** **0 threats** (পরিষ্কার)
- **বিস্তারিত তালিকা ও চেকসাম:** [manifest.csv](manifest.csv) · [SHA256SUMS.txt](SHA256SUMS.txt)

## ফোল্ডার অনুযায়ী ফাইল সংখ্যা

| ফোল্ডার | ফাইল সংখ্যা | মোট সাইজ |
| :--- | ---: | ---: |
| `TP-Link/` | 29 | 281.00 MB |
| `Tenda/` | 8 | 34.00 MB |
| `D-Link/` | 4 | 18.00 MB |
| `FiberHome/` | 3 | 32.00 MB |
| `Huawei/` | 3 | 270.00 MB |
| `Kasda/` | 3 | 24.00 MB |
| `Sagemcom/` | 3 | 148.00 MB |
| `Digisol_HR3400/` | 1 | 2.00 MB |
| `GreenPacket_DT-350/` | 1 | 132.00 MB |
| `iBall_WRX300NM/` | 1 | 4.00 MB |
| `Linksys_WAG160N/` | 1 | 4.00 MB |
| `Mercusys_MW325Rv4.1/` | 1 | 1.00 MB |
| `Netgear_JWNR2010v5/` | 1 | 4.00 MB |
| `Netis_WF2419D/` | 1 | 4.00 MB |
| `Technicolor_TD5130v1/` | 1 | 4.00 MB |
| `TOTOLINK_N300RT/` | 1 | 4.00 MB |
| `ZyXEL_DEL1201-T10A/` | 1 | 4.00 MB |

## `up_boot` থেকে তৈরি ও QC-পাস করা ৩টি ফুল MT7628 ডাম্প

- **`TP-Link/WR840Nv5_EU/WR840Nv5_EU_donorART_dump_4MB.bin`** (`4 MB`): সর্বশেষ অফিশিয়াল `211109` (`hwVer=5`) থেকে `512B` হেডার কেটে, পরিষ্কার `0xFF` কনফিগ (`0x3e0000`), **একই মডেলের** `WR840Nv5` RF ক্যালিব্রেশন ART (`0x3f0000`), টেস্ট MAC `02:84:05:00:00:01` (`+0x04` ও `+0xf100`), ডামি WPS PIN `12345670`, রিজিয়ন `EUR`, ডোনার deviceId মোছা।
- **`TP-Link/WR840Nv4_EU/WR840Nv4_EU_donorART_dump_8MB.bin`** (`8 MB`): `hwVer=4` (`2017-04-21`) থেকে `512B` হেডার কেটে, পরিষ্কার `0xFF` কনফিগ (`0x7c0000..0x7effff`), MT7628 ডোনার ART (`0x7f0000`), টেস্ট MAC `02:84:04:00:00:01` (`+0x04` ও `+0xf100`), ডামি WPS PIN `12345670`, রিজিয়ন `EUR`, ডোনার deviceId মোছা।
- **`TP-Link/WR841Nv14_US/WR841Nv14_US_donorART_dump_4MB.bin`** (`4 MB`): `hwVer=14` (`2018-03-19`) থেকে `512B` হেডার কেটে, পরিষ্কার `0xFF` কনফিগ (`0x3e0000`), MT7628 ডোনার ART (`0x3f0000`), টেস্ট MAC `02:84:14:00:00:01` (`+0x04` ও `+0xf100`), ডামি WPS PIN `12345670`, রিজিয়ন `US`, ডোনার deviceId মোছা।
- *(Atheros-ভিত্তিক `MR3420v2_up_boot_3.88MB.bin` সঠিক ART না থাকায় মুছে ফেলা হয়েছে।)*

> **টিপ:** এই ৩টি ডোনার-ART ডাম্পে স্থায়ীভাবে ব্যবহার করার সময় সম্ভব হলে রাউটারের মূল চিপের ART/MAC (নিচের স্টিকারের MAC) বসিয়ে নেবেন।

## পাসওয়ার্ড / ইউজার কনফিগ ক্লিনিং (মোট 15টি ডাম্প)

- `D-Link/DIR-615_E4/DIR-615_E4_RU_dump_4MB.bin`: DIR-615 NVRAM@0x30000: blanked [admin_password, wan_pppoe_username_00, wan_pppoe_password_00, wan_pptp_username, wan_pptp_password, log_email_password, wlan0_psk_pass_phrase, asp_temp_37] (preserved MAC/PIN/RF)
- `Tenda/AC6v2_CN/AC6v2_CN_dump_8MB.bin`: CFM banks 0x7d0000..0x7effff erased to 0xFF + FLSH@0x7f0000: blanked [wl1.1_wpa_psk, wl0_wpa_psk, wl1_wpa_psk, wl1.3_wpa_psk], len 22080->22032, crc8 0xf7->0x5e (verified)
- `Tenda/F3v2/F3v2_dump_1MB.bin`: User NVRAM sector 0xf8000..0xfbfff erased to 0xFF (removed ALI CHUHDARY / Chuhdary2575775 / admin pw / PPPoE; calibration 0x6000 intact)
- `Tenda/N301v5/N301v5_dump_1MB.bin`: User NVRAM sectors 0xf5000..0xf6fff erased to 0xFF (removed RN LOVER / 50502020 / PPPoE AD-muhamadimtiaz; calibration 0xa000 & 0xf7000 intact)
- `TP-Link/C20iv1/C20iv1_dump_8MB.bin`: User config sector 0x7c0000..0x7cffff erased to 0xFF (factory reset; ART 0x7f0000 intact)
- `TP-Link/C20v4/C20v4_dump_8MB.bin`: User config sector 0x7c0000..0x7cffff erased to 0xFF (factory reset; ART 0x7f0000 intact)
- `TP-Link/C20v5/C20v5_dump_8MB.bin`: User config sector 0x7c0000..0x7cffff erased to 0xFF (factory reset; ART 0x7f0000 intact)
- `TP-Link/C50v4/C50v4_dump_8MB.bin`: User config sector 0x7c0000..0x7cffff erased to 0xFF (factory reset; ART 0x7f0000 intact)
- `TP-Link/MR100v1/MR100v1_dump_4MB.bin`: User config sector 0x3e0000..0x3effff erased to 0xFF (factory reset; ART 0x3f0000 intact)
- `TP-Link/WA5210Gv1/WA5210Gv1_stock_dump_4MB.bin`: User config sector 0x1c0000..0x1cffff erased to 0xFF (removed Hello123World; MAC F8:D1:11:B9:65:12 & Atheros 5aa5 ART 0x1f0000 intact)
- `TP-Link/WR840Nv4_EU/WR840Nv4_EU_donorART_dump_8MB.bin`: Clean 0xFF config sector (factory reset); donor test MAC 02:84:04:00:00:01, dummy PIN 12345670, region EUR, donor deviceId cleared
- `TP-Link/WR840Nv5_EU/WR840Nv5_EU_donorART_dump_4MB.bin`: Clean 0xFF config sector (factory reset); donor test MAC 02:84:05:00:00:01, dummy PIN 12345670, region EUR, donor deviceId cleared
- `TP-Link/WR840Nv5/WR840Nv5_dump_4MB.bin`: User config sector 0x3e0000..0x3effff erased to 0xFF (removed previous owner SSID/PSK; ART 0x3f0000 intact)
- `TP-Link/WR840Nv6/WR840Nv6_dump_4MB.bin`: User config sector 0x3e0000..0x3effff erased to 0xFF (factory reset; ART 0x3f0000 intact)
- `TP-Link/WR841Nv14_US/WR841Nv14_US_donorART_dump_4MB.bin`: Clean 0xFF config sector (factory reset); donor test MAC 02:84:14:00:00:01, dummy PIN 12345670, region US, donor deviceId cleared

> **নোট:** `Tenda/N3`, `Netgear_JWNR2010v5`, `Technicolor_TD5130v1`, `Huawei/HG523`, ও `TP-Link/WA5210G_UBNT_Mod`-এ কেবল **ফ্যাক্টরি ডিফল্ট** লগইন (`admin/12345678`, `password`, `1234`, `ubnt/ubnt`) আছে।

## ভুল নাম সংশোধন ও নোট

- **`TP-Link/WR740Nv5/`**: সোর্সে ভুল করে **TL-WR720N** লেখা ছিল → ভেতরে `hwId=0x07400005` ও `TL-WR740N_TL-WR741ND`।
- **`Tenda/AC6v2_CN/`**: সোর্সে ভুল করে **Tenda AC10 AC1200 V1.0** লেখা ছিল → ভেতরে `fireversion=ac6_V2.0.0.0(6142)_cn` ও `boardnum=ac6`।
- **`Tenda/F3v2/`**: সোর্সে ভুল করে **Tenda F3 v3.0** লেখা ছিল → ভেতরে `BOARD_NAME=F3_V2.0`।
- **`GreenPacket_DT-350/`**: সোর্সে ভুল করে **DT-360** লেখা ছিল → ভেতরে `greenpacket.com/DT350/version.txt`।
- **`TP-Link/C6v3.2_US/`**: নিশ্চিত **Archer C6 v3.20 (US)** (`1.0.14 Build 20211118`)।
- **`TP-Link/WA5210G_UBNT_Mod/`**: হার্ডওয়্যার `AR5001AP`, ভেতরে **Ubiquiti NanoStation2** মোড ফার্মওয়্যার (ডিফল্ট `ubnt/ubnt`)।
- **`TP-Link/WA5210Gv1/`**: স্টক **VxWorks** 4 MB ডাম্প (`MAC: F8:D1:11:B9:65:12`, `Atheros 5aa5 ART`, `Hello123World` মুছে ফ্যাক্টরি রিসেট করা)।
- **`D-Link/DIR-615_2MB_RTL8671/`**: ভেতরের কমপ্রেসড `router.img` থেকে মডেল নাম প্লেইনটেক্সটে নিশ্চিত হয়নি; ফ্ল্যাশ করার আগে চিপ/PCB মিলিয়ে নেবেন।

## সতর্কতা

- ফ্ল্যাশ করার আগে অবশ্যই মূল চিপের ব্যাকআপ নেবেন এবং সঠিক মডেল ও হার্ডওয়্যার ভার্সন (v1/v2/v4/v5/v6) মিলিয়ে নেবেন।
