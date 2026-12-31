---
title: XigmaNAS 儲存與 RAID
date: 2026-12-31
description: Linux Server 第七單元：儲存和備份的差別、DAS／NAS／SAN、RAID 怎麼選，用 XigmaNAS 架一台儲存伺服器，做網路芳鄰分享、RAID 1 和需要帳號的 FTP
tags: [Linux, Linux/伺服器, Linux/磁碟, 儲存]
---

這一篇架一台專門放檔案的伺服器：大家可以用網路芳鄰存取，重要的資料放在 RAID 1 上，再用 FTP 限定帳號才能進來。

## 儲存不等於備份

| | 儲存 | 備份 |
| --- | --- | --- |
| 做什麼 | 把檔案放好 | 複製一份到別的地方 |
| 時間 | 不固定 | 固定 |
| 內容 | 可能不完整 | 完整 |
| 目標 | 資料安全 | **還原得回來** |

> [!warning] RAID 不是備份
> RAID 保護的是「硬碟壞掉」。不小心刪檔、中勒索病毒，兩顆硬碟會同時被改掉，還是要另外備份。

## 儲存設備的類型

| 類型 | 怎麼接 | 特色 |
| --- | --- | --- |
| DAS | 用線直接接在主機上 | 便宜，只有那台主機能用 |
| NAS | 接在網路上，分享**檔案** | 很多人一起用，最常見 |
| SAN（IP） | 走網路，給主機一顆**磁碟** | 用 iSCSI，擴充性好 |
| SAN（FC） | 走專用光纖 | 最快、最貴 |

存取方式也分三種：**檔案儲存**（像資料夾，NAS）、**區塊儲存**（像一顆硬碟，SAN）、**物件儲存**（用網址存取，像 AWS S3）。

## RAID：把好幾顆硬碟當一顆用

| 等級 | 怎麼放 | 最少幾顆 | 可用容量 | 壞一顆 |
| --- | --- | --- | --- | --- |
| JBOD | 接在一起 | 1 | 全部 | 那顆的資料沒了 |
| RAID 0 | 拆開同時寫，最快 | 2 | 全部 | **全部沒了** |
| RAID 1 | 兩顆寫一樣的 | 2 | 一半 | 沒事 |
| RAID 5 | 拆開寫，加一份校驗 | 3 | 少一顆 | 沒事 |
| RAID 6 | 拆開寫，加兩份校驗 | 4 | 少兩顆 | 沒事，壞兩顆也可以 |
| RAID 10 | 先鏡像再拆開 | 4 | 一半 | 沒事 |

（講義只列名稱，這張比較表是另外補充的，以同樣大小的硬碟計算。）

RAID 可以用三種方式做：

| | 主機板晶片 | 獨立 RAID 卡 | 軟體 RAID |
| --- | --- | --- | --- |
| 效能與穩定 | 普通 | **最好** | 較差 |
| 吃 CPU | 一些 | 最少 | 最多 |
| 費用 | 低 | 高 | 低 |

這次用軟體 RAID。

## 備份的範圍

| 類型 | 備份什麼 | 還原時需要 |
| --- | --- | --- |
| 完整備份 | 全部 | 一份就好 |
| 差異備份 | **上次完整備份**之後變動的 | 完整 + 最後一份差異 |
| 增量備份 | **上一次備份**之後變動的 | 完整 + 之後每一份增量 |

增量最省空間，但還原最麻煩，中間壞一份就接不起來。備份最好有一份放在別的地方（異地備援）。

## XigmaNAS 是什麼

一套免費、開放原始碼的 NAS 系統，底層是 FreeBSD，全部用網頁操作。

它和 FreeNAS 是同一個祖先。FreeNAS 0.7 之後分成三條路：

```mermaid
flowchart LR
  A["FreeNAS 0.7"] --> B["FreeNAS 8 之後<br/>TrueNAS"]
  A --> C["openmediavault<br/>改用 Debian"]
  A --> D["NAS4Free"] --> E["XigmaNAS"]
```

支援的分享方式很多：SMB（Windows）、NFS（Linux）、AFP（Mac）、FTP、iSCSI、rsync。

## Part 1：安裝

| 項目 | 設定 |
| --- | --- |
| CPU／記憶體 | 2 核心以上／2 GB 以上 |
| 磁碟 | 系統 200 GB，之後再加兩顆 320 GB |
| 網路 | Host-Only，`192.168.100.51` |

從 [SourceForge](https://sourceforge.net/projects/xigmanas/files/) 下載光碟映像檔，開機後：

1. 選 `9) Install/Upgrade from LiveCD/LiveUSB`，再選 **Full OS/GPT + DATA/SWAP**。
2. 來源選光碟，目的地選 `da0`。
3. 系統分割區用預設 3072 MB，SWAP 用預設 1024 MB，DATA 輸入 `ALL`（剩下的都拿來放資料）。
4. 裝完關機，**拿出光碟**，再開機。

開機後在文字選單設定網路：

- `1) Configure Network Interfaces`：選網卡 `em0`。
- `2) Configure Network IP Address`：不用 DHCP，填 `192.168.100.51`、遮罩 `24`、閘道器 `192.168.100.254`、DNS `168.95.1.1`。

用瀏覽器開 `http://192.168.100.51`，預設帳號 `admin`、密碼 `xigmanas`。到 **System → General** 先**改密碼**，再設時區 `Asia/Taipei`、NTP `time.stdtime.gov.tw`、主機名稱 `storage-server`。

## 設定儲存空間的順序

後面不管哪一種分享，都是同樣的四步：

```mermaid
flowchart LR
  A["1. 納入管理<br/>Disks → Management"] --> B["2. 格式化"]
  B --> C["3. 建立掛載點<br/>/mnt/名稱"]
  C --> D["4. 開啟分享服務"]
```

每一步按 **Add** 之後，都要再按 **Apply changes** 才會生效。

## Part 2：網路芳鄰分享

1. **Disks → Management**：加入 `da0`，檔案系統選 UFS，啟用 S.M.A.R.T.（硬碟健康檢查）。
2. 格式化：不用做，安裝時已經格式化。
3. **Disks → Mount Point**：選 `da0`、GPT、分割區 `4`、UFS，名稱 `smbArea`。前面三個分割區是開機、系統和 SWAP，第 4 個才是 DATA。
4. **Services → CIFS/SMB → Shares**：名稱 `Shares`，路徑 `/mnt/smbArea`。
5. **Services → CIFS/SMB**：勾 Enable，工作群組 `WORKGROUP`，最高協定 SMB3。

從 client1 測試：

```bash
apt install smbclient
smbclient //192.168.100.51/Shares
```

`smbclient` 是文字版的網路芳鄰。密碼直接按 Enter，進去後試建一個目錄：

```text
smb: \> mkdir test.dir
smb: \> dir
smb: \> quit
```

Windows 可以在檔案總管的網址列輸入 `\\192.168.100.51\Shares`。

## Part 3：RAID 1 加 FTP

### 1. 建立帳號

目標是 amy 可以用 FTP，bob 不行。**Access → Users & Groups**：

| | amy | bob |
| --- | --- | --- |
| Shell | No Login | No Login |
| Primary Group | guest | guest |
| 其他群組 | **勾 ftp** | **不勾 ftp** |

`No Login` 代表這個帳號只能用服務，不能登入主機本身。

> [!note] 差別在 ftp 群組
> 講義的目標寫 bob 不能登入 FTP，但 bob 的設定步驟也勾了 ftp 群組，兩邊對不起來。測試結果是 bob 被拒絕（`530 Login incorrect`），所以這裡寫成不勾。

### 2. 做成 RAID 1

關機，加上兩顆 320 GB 硬碟，再開機：

1. **Disks → Management**：加入 `da1` 和 `da2`，檔案系統都選 **Software RAID**。
2. **Disks → Software RAID**：名稱 `raid1Disk`，勾選 `da1`、`da2`，勾 **Create and initialize RAID**，選 **RAID-1**。
3. **Disks → Management → HDD Format**：把 `raid1Disk` 格式化成 UFS。
4. **Disks → Mount Point**：選 `raid1Disk`、分割區 `1`，名稱 `ftpArea`，群組選 `ftp`。

> [!warning] 初始化和格式化會清空硬碟
> 動手前看清楚選的是哪一顆。

`Round-robin read` 是讀取時兩顆輪流，速度會快一點；寫入還是兩顆都要寫。

### 3. 開啟 FTP

**Services → FTP**，勾 Enable：

| 設定 | 值 | 意思 |
| --- | --- | --- |
| TCP Port | 21 | FTP 預設的 Port |
| Max. Clients | 5 | 最多同時 5 個人 |
| Max. Connections Per Host | 2 | 同一台電腦最多 2 條連線 |
| Authenticated Users | 勾選 | 要有帳號，不准匿名 |
| Additional Parameters | `DefaultRoot /mnt/ftpArea` | 登入後只看得到這個目錄 |

### 4. 測試

```bash
ftp 192.168.100.51
```

用 amy 登入，看到 `230 User amy logged in`，再 `mkdir amy.dir`、`dir`、`bye`。用 bob 登入，會看到 `530 Login incorrect`。

FTP 的帳號密碼是**明文**傳輸，只適合內部練習，正式環境用 SFTP。

## 重點整理

- 儲存是放好，備份是多一份，RAID 只防硬碟壞掉。
- 設定順序：納入管理 → 格式化 → 掛載點 → 分享服務。
- 能不能用 FTP，看有沒有加入 `ftp` 群組。

## 延伸閱讀

- 上一篇：[[2026-12-31 GoAccess 日誌分析|GoAccess 日誌分析]]
- 下一篇：[[2026-12-31 LibreNMS 監控|LibreNMS 監控]]
- [[2026-12-19 磁碟、檔案系統、掛載與 LVM|磁碟、檔案系統、掛載與 LVM]]
- [[2026-12-20 儲存與 iSCSI|VMware 的儲存與 iSCSI]]
- [[文章/AWS/2026-12-21 S3 儲存貯體|S3 儲存貯體]]
- [[FTP 與 TCP]]
