---
title: Webmin 與 Clonezilla 備份
date: 2026-12-31
description: Linux Server 第九單元：用 Webmin 和 Usermin 在網頁上管理 Linux，再用 Clonezilla（再生龍）把整顆硬碟做成映像檔，壞了可以整台還原
tags: [Linux, Linux/伺服器, 備份]
---

課程最後兩個工具：一個讓管理變簡單，一個讓主機壞掉時能整台救回來。

## 為什麼系統難管

不是難，是**複雜**。每種功能有不同的套件，每個套件有自己的設定檔寫法，換一個作業系統又不一樣。所以有人做了網頁介面，把常用的設定集中在一起：

| 套件 | 管什麼 |
| --- | --- |
| **Webmin** | 整台 Linux 主機 |
| Cockpit | 整台 Linux 主機，比較簡潔 |
| cPanel | 虛擬主機（付費） |
| phpMyAdmin、MySQL Workbench | 資料庫 |
| CUPS | 印表機 |

網頁介面方便，但背後改的還是同樣的設定檔。先懂設定檔，介面出問題時才知道怎麼處理。

## Webmin

管得到帳號、檔案、掛載、排程、網路，也能管 DNS、DHCP、網站、資料庫等服務。任選一台主機安裝，這裡用 client1。

### 1. 加入官方套件庫

Ubuntu 內建的套件庫沒有 Webmin，要先加官方的：

```bash
curl -o webmin-setup-repo.sh https://raw.githubusercontent.com/webmin/webmin/master/webmin-setup-repo.sh
bash webmin-setup-repo.sh
```

第一行下載設定程式，第二行執行，問 `Setup Webmin releases repository?` 時輸入 `y`。

從網路下載的程式用 root 執行之前，先用 `less webmin-setup-repo.sh` 看一下內容，並確認網址是官方的。

### 2. 安裝並登入

```bash
apt install webmin --install-recommends
```

`--install-recommends` 會連建議的套件一起裝。

用瀏覽器開 `https://<client1 的 IP>:10000/`，用 root 登入。一定要打 `https`。瀏覽器會警告憑證不受信任，因為憑證是主機自己簽的，內部練習可以繼續。

> [!warning] 不要把 10000 Port 開到外面
> 登入 Webmin 就等於拿到整台主機的 root。只在內部網路用，或透過 VPN 連。

## Usermin

Webmin 的搭檔，給**一般使用者**用，只能管自己的檔案、信件和帳號設定。

```bash
apt install usermin --install-recommends
```

網址是 `https://<client1 的 IP>:20000/`，用一般帳號登入。

| | Webmin | Usermin |
| --- | --- | --- |
| 給誰用 | 管理者 | 一般使用者 |
| Port | 10000 | 20000 |
| 能管 | 整台主機 | 自己的東西 |

## 映像檔備份

| | 檔案備份 | 映像檔備份 |
| --- | --- | --- |
| 單位 | 一個一個檔案 | 整個分割區或整顆硬碟 |
| 還原後 | 只有檔案，系統要重裝 | 系統、設定、資料都回來 |
| 適合 | 每天備份資料 | 整台主機的狀態 |

兩種要搭配使用：映像檔救系統，檔案備份救最近的資料。

### 什麼時候做

- **階段性**：系統裝好、設定完成時做一份；服務架好後再做一份。
- **定期**：整台系統定期做，資料磁碟例如每年做一次。
- **搬家**：換主機、換硬碟時。

備份檔放在外接硬碟或網路空間，**不要放在同一顆硬碟**，不然硬碟壞了一起不見。

## Clonezilla（再生龍）

國家高速網路與計算中心開發的免費軟體，可以備份和還原分割區或整顆硬碟，支援 Linux（ext4、xfs 等）、Windows（NTFS）和 Mac 的檔案系統。它只複製**有用到的區塊**，比 `dd` 整顆照抄快，也比較省空間。

### 操作流程

1. 從[官方網站](https://clonezilla.nchc.org.tw/clonezilla-live/download/)下載 ISO。
2. 放進 client1 的光碟機，從光碟開機。
3. 選語言，選 **device-image**（硬碟和映像檔互轉）。
4. 選映像檔要放哪裡：本機的另一顆硬碟、SSH、Samba 或 NFS。
5. 選模式：

| 模式 | 做什麼 |
| --- | --- |
| `savedisk` | 整顆硬碟 → 映像檔（備份） |
| `restoredisk` | 映像檔 → 整顆硬碟（還原） |
| `saveparts`／`restoreparts` | 只處理某個分割區 |

（講義只寫到「開機 → 備份／還原」，第 3 到 5 步是依 Clonezilla 的選單補充的。）

第 4 步可以選 Samba，直接存到前面架的 [[2026-12-31 XigmaNAS 儲存與 RAID|XigmaNAS]]。

> [!warning] 還原會蓋掉整顆硬碟
> 還原前確認目標硬碟選對，上面的資料會全部消失。目標硬碟也不能比原本的小。

### 備份要試著還原

備份做完，找一台空的虛擬機還原看看，能開機、服務正常才算數。沒有測試過的備份，不知道能不能用。

## 重點整理

- Webmin 給管理者（10000），Usermin 給使用者（20000），都只放在內部網路。
- 檔案備份救資料，映像檔備份救整台主機。
- Clonezilla 從光碟開機，選 device-image，再選 savedisk 或 restoredisk。
- 備份放在別的地方，而且要真的還原過一次。

## 延伸閱讀

- 上一篇：[[2026-12-31 LibreNMS 監控|LibreNMS 監控]]
- 回到開頭：[[2026-12-31 Linux Server 課程架構與系統母機|課程架構與系統母機]]
- [[2026-12-19 磁碟、檔案系統、掛載與 LVM|磁碟、檔案系統、掛載與 LVM]]：dd
