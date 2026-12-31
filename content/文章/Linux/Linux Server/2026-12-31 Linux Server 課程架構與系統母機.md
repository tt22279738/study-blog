---
title: Linux Server 課程架構與系統母機
date: 2026-12-31
description: Linux Server 第一單元：伺服器管理在管什麼、建置前要規劃什麼，整門課要架的網路長什麼樣子，以及先做一台系統母機再複製出所有伺服器
tags: [Linux, Linux/伺服器, 虛擬化]
---

這門課用虛擬機器架出一間小公司的網路：防火牆、DHCP、DNS、網站、入侵防禦、日誌分析、儲存、監控、備份。這一篇先看全貌，再準備後面每一台都會用到的「系統母機」。

## 整門課要架的東西

```mermaid
flowchart TB
  OUT["外部網路"] --> FW["pfSense 防火牆<br/>192.168.100.254"]
  OUT --> W0["web-server0<br/>反向代理、負載平衡、fail2ban<br/>內 192.168.100.30"]
  OUT --> DNS["dns-server<br/>BIND<br/>內 192.168.100.21"]
  subgraph LAN["內部網路 192.168.100.0/24"]
    DHCP["dhcp-server<br/>.11"]
    W1["web-server1<br/>.31"]
    W2["web-server2<br/>.32"]
    ST["storage-server<br/>XigmaNAS .51"]
    AN["analysis-server<br/>GoAccess .61"]
    SE["sensor-server<br/>LibreNMS .71"]
    C["client1、client2<br/>由 DHCP 發 IP"]
  end
  FW --> LAN
  W0 --> W1
  W0 --> W2
  W2 -. "rsync 同步網頁" .-> W1
  AN -. "NFS 讀日誌" .-> W0
```

| 主機 | 內部 IP | 做什麼 | 筆記 |
| --- | --- | --- | --- |
| gw24 | 192.168.100.254 | 防火牆、閘道器 | [[2026-12-31 pfSense 防火牆\|pfSense]] |
| dhcp-server | 192.168.100.11 | 自動發 IP | [[2026-12-31 DHCP 伺服器\|DHCP]] |
| dns-server | 192.168.100.21 | 網址和 IP 互查 | [[2026-12-31 DNS 伺服器與 BIND\|DNS]] |
| web-server0 | 192.168.100.30 | 對外的網站入口 | [[2026-12-31 Nginx 網站與反向代理\|Nginx]]、[[2026-12-31 fail2ban 與正規表示式\|fail2ban]] |
| web-server1、2 | 192.168.100.31、32 | 真正放網頁的主機 | [[2026-12-31 Nginx 網站與反向代理\|Nginx]] |
| storage-server | 192.168.100.51 | 檔案分享、RAID | [[2026-12-31 XigmaNAS 儲存與 RAID\|XigmaNAS]] |
| analysis-server | 192.168.100.61 | 分析網站日誌 | [[2026-12-31 GoAccess 日誌分析\|GoAccess]] |
| sensor-server | 192.168.100.71 | 監控所有主機 | [[2026-12-31 LibreNMS 監控\|LibreNMS]] |

> [!note] 筆記裡的對外 IP 和網域是講義的示範值
> `140.115.236.x` 和 `tibame.com` 都是講義的例子。自己做的時候，對外 IP 要換成教室分配到的，密碼一律寫成 `<密碼>`。

## 現在的伺服器管理重點

- **軟體重於硬體**：硬體看架構，軟體看功能。交換器、伺服器、桌機都可以用軟體做出來，例如軟體定義網路（SDN）、虛擬化、公有雲和私有雲。
- **服務不能中斷**：升級、備份、還原都希望不停機，壞了要能自動修復或快速復原。
- **資安分兩塊**：

| | 保護什麼 | 靠什麼 |
| --- | --- | --- |
| 資料安全 | 資料不能不見 | 本地和異地儲存、完整和差異備份 |
| 資訊安全 | 不讓人闖進來 | 防火牆、入侵偵測（IDS）、入侵防禦（IPS） |

- **容器和公有雲**是另外兩條路。容器輕、開得快；公有雲不用買硬體、不用自己裝。兩者是趨勢，但目前不是完全取代自己架的伺服器。

## 管理者常遇到的問題

| 時間點 | 常見問題 |
| --- | --- |
| 建置時 | 硬體不夠力、軟體不再更新、不同品牌合不來、猜不到未來需求、選擇太多 |
| 管理時 | **問題幾乎都是使用者先發現**、突然壞掉、不知道壞在網路還是系統、能修的時間很短 |

後面學的監控（LibreNMS）和日誌分析（GoAccess），就是為了比使用者更早發現問題。

平常的管理可以分成四件事：

1. **教育**（預防）：教使用方式和資安觀念。
2. **限制**（排除）：用權限和防火牆擋掉不該做的事。
3. **監視**（預測）：看流量和流向。
4. **定期維護**：確認整體狀態穩定。

## 建置前的規劃

1. **確認需求**：現在要什麼，以後可能要什麼。
2. **確認規格**：品牌、硬體等級、線材、供電、軟體授權。
3. **畫拓樸圖**：從實作、維護到升級都要用。
4. **做檢查表**：接線、設定、流向、流量上限逐項確認。
5. **確認維護與保固**：保固多久、包含什麼、怎麼叫修。

## 準備虛擬網路

**為什麼要做：**全部用虛擬機器模擬，要先有「裡面」和「外面」兩個網路，防火牆才有東西可以隔開。

| 網路類型 | 當成什麼 | 設定 |
| --- | --- | --- |
| Host-Only | 內部網路 | `192.168.100.0/24`，**關掉虛擬軟體自帶的 DHCP** |
| Bridged | 外部網路 | 跟實體電腦同一個網段 |

> [!warning] Host-Only 的 DHCP 一定要關
> 後面會自己架 DHCP。同一個網路有兩台 DHCP，用戶端會拿到誰發的 IP 不一定，很難除錯。

三種網路模式的差別可以看 [[2026-12-20 Workstation 網路模式|Workstation 網路模式]]。

## 製作系統母機

**為什麼要做：**後面要開將近十台主機，每台都從頭安裝太花時間。先做好一台母機，把共同的設定都弄好，之後用複製（Clone）的。

### 硬體規格

| 項目 | 設定 |
| --- | --- |
| CPU | 2 顆處理器、2 核心以上，啟用虛擬化 |
| 記憶體 | 2 GB 以上 |
| 磁碟 | 200 GB 以上 |
| 網路 | 安裝時用 NAT（才能下載套件），裝完改成 Host-Only |

### 系統與通用設定

作業系統用 **Ubuntu 24.04 LTS Server**，主機名稱 `lsbase`，網路用 DHCP。LTS 是長期支援版，伺服器要穩定，所以選它。

```bash
apt update
apt upgrade
apt install vim ssh
```

- `apt update`：更新「有哪些套件、最新版是多少」的清單，還沒有安裝任何東西。
- `apt upgrade`：照清單把已安裝的套件升級到新版。
- `apt install`：安裝指定的套件。

vim 的個人設定寫在 `~/.vimrc`：

```vim
set nu
set ts=4
```

`set nu` 顯示行號，`set ts=4` 讓一個 Tab 顯示成 4 格寬。

SSH 要讓 root 能遠端登入，改 `/etc/ssh/sshd_config`：

```text
PermitRootLogin yes
```

> [!warning] 這個設定只適合練習環境
> 正式的伺服器不要開放 root 用密碼登入，會一直被猜密碼。可以改成 `prohibit-password`（只准用金鑰），或用一般帳號登入再 `sudo`。

### 複製出新主機後要改什麼

每次從母機複製，第一件事都是改名字和 IP：

```bash
hostnamectl set-hostname client1
exit
```

`hostnamectl set-hostname` 會改掉主機名稱，重新登入後提示字元才會換成新名字。

固定 IP 寫在 `/etc/netplan/` 底下的 `.yaml` 檔。以 dhcp-server 為例：

```yaml
network:
  version: 2
  ethernets:
    ens33:
      dhcp4: no
      dhcp6: no
      addresses:
        - 192.168.100.11/24
      routes:
        - to: default
          via: 192.168.100.254
      nameservers:
        addresses:
          - 8.8.8.8
          - 168.95.1.1
```

| 欄位 | 意思 |
| --- | --- |
| `ens33` | 網卡名稱，用 `ip address show` 查，每台可能不同 |
| `dhcp4: no` | 不要自動取得 IP，用下面寫的 |
| `addresses` | 這台的 IP 和遮罩 |
| `routes` 的 `default` | 不知道往哪送的封包，都交給 `via` 這個閘道器 |
| `nameservers` | 查網址要問的 DNS |

```bash
netplan apply
ip address show
ping -c 1 www.google.com
```

- `netplan apply`：讓設定生效。
- `ip address show`：確認 IP 有換過來。
- `ping -c 1`：只送一個封包。用網址測試，可以同時確認**網路通**和 **DNS 查得到**。

後面每一篇的「改主機名稱、設固定 IP」都是這一段，只換名字和 IP，不再重複。

> [!note] 舊寫法 `gateway4`
> Ubuntu 21.10 以前的教學會寫 `gateway4: 192.168.100.254`。這個寫法已經淘汰，現在用 `routes`。另外 YAML 靠縮排分層，**只能用空白，不能用 Tab**。

## 重點整理

- 整門課是一張網路圖，每個單元補上其中一台。
- 內部網路用 Host-Only，外部用 Bridged，虛擬軟體的 DHCP 要關。
- 共同的設定先做在母機裡，複製出來只改主機名稱和 IP。

## 延伸閱讀

- 下一篇：[[2026-12-31 pfSense 防火牆|pfSense 防火牆]]
- [[2026-12-19 vim 與網路設定|vim 與網路設定]]
- [[2026-12-19 SSH、時間同步與 NFS|SSH、時間同步與 NFS]]
