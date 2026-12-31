---
title: Linux Server
date: 2026-12-19
---

在 Linux 上架設與管理伺服器服務的筆記，依課程講義分成 10 個主題。整門課架出一間小公司的網路，每一篇補上其中一台主機。

```mermaid
flowchart LR
  A["規劃與母機"] --> B["防火牆"]
  B --> C["DHCP、DNS"]
  C --> D["網站"]
  D --> E["資安與日誌"]
  E --> F["儲存、監控、備份"]
```

## 規劃

1. [[2026-12-31 Linux Server 課程架構與系統母機|課程架構與系統母機]]：整體網路圖、建置前的規劃、虛擬網路、製作母機、netplan

## 網路基礎服務

2. [[2026-12-31 pfSense 防火牆|pfSense 防火牆]]：規則與動作、通訊埠轉發、封鎖網站、流量管制
3. [[2026-12-31 DHCP 伺服器|DHCP 伺服器]]：DORA 四步驟、isc-dhcp-server、動態與固定分配
4. [[2026-12-31 DNS 伺服器與 BIND|DNS 伺服器與 BIND]]：查詢過程、網域申請、正解檔與反解檔

## 網站

5. [[2026-12-31 Nginx 網站與反向代理|Nginx 網站與反向代理]]：PHP、金鑰登入、rsync 同步、反向代理、負載平衡

## 資安與日誌

6. [[2026-12-31 fail2ban 與正規表示式|fail2ban 與正規表示式]]：IDS 與 IPS、regex 寫法、自動封鎖、iptables
7. [[2026-12-31 GoAccess 日誌分析|GoAccess 日誌分析]]：NFS 唯讀分享、日誌格式、終端機與網頁報表

## 儲存、監控與備份

8. [[2026-12-31 XigmaNAS 儲存與 RAID|XigmaNAS 儲存與 RAID]]：NAS 與 SAN、RAID 比較、SMB、FTP
9. [[2026-12-31 LibreNMS 監控|LibreNMS 監控]]：SNMP、五種監測方式、安裝、加入設備、Agent
10. [[2026-12-31 Webmin 與 Clonezilla 備份|Webmin 與 Clonezilla 備份]]：網頁管理介面、映像檔備份與還原

> [!note] 這些筆記依課程講義整理
> 講義裡打錯的指令和前後不一致的地方已經修正，另外補充的內容在文中有註明。
