---
title: Workstation 網路模式
date: 2026-12-20
description: VMware Workstation 的 Bridged、Host-only、NAT 三種虛擬網路差在哪，以及實驗用的 VMnet10 怎麼建
tags: [VMware, 虛擬化]
---

VMware Workstation 用**虛擬交換機**（VMnet0～VMnet19）把 VM 接起來。每台 VM 的網卡接到哪一台 VMnet，就決定它能跟誰通。

| 預設交換機 | 模式 | 數量限制 |
| --- | --- | --- |
| VMnet0 | Bridged | 每張實體網卡只能綁 1 台 Bridged 交換機 |
| VMnet1 | Host-only | 可以建很多台 |
| VMnet8 | NAT | 只能有 1 台 |

設定位置：Workstation 選單 **Edit → Virtual Network Editor**。

## Bridged（橋接）

VM 直接接到主機的實體網卡所在的區網，就像區網裡多了一台電腦。

```mermaid
flowchart LR
  VM1["VM"] --- V0["VMnet0"]
  VM2["VM"] --- V0
  V0 --- NIC["主機實體網卡"] --- LAN["實體區網 / 路由器"]
  PC["主機"] --- NIC
```

- VM 的 IP 跟主機同一個網段，由區網的 DHCP 或手動設定。
- 區網裡其他電腦看得到 VM，VM 也能上網。
- 適合：VM 要被外面的人連線。

## Host-only（僅主機）

只有主機和 VM 之間的私有網路，**出不去外面**。主機靠一張「主機虛擬網卡」（host virtual adapter，例如 VMware Network Adapter VMnet1）接到這個網路，不是用實體網卡。

```mermaid
flowchart LR
  VM1["VM"] --- V1["VMnet1"]
  VM2["VM"] --- V1
  V1 --- HV["主機虛擬網卡"] --- PC["主機"]
```

- VM 之間、VM 和主機之間可以互通。
- 跟外部完全隔開，適合做不想影響真實網路的實驗。
- 可以建很多台，切出不同的實驗網段。

## NAT

VM 在一個私有網段，透過 VMware 的 NAT 裝置借用主機的 IP 上網。

```mermaid
flowchart LR
  VM1["VM"] --- V8["VMnet8"]
  VM2["VM"] --- V8
  V8 --- N["NAT 裝置<br/>（含 DHCP）"] --- NIC["主機實體網卡"] --- NET["網際網路"]
  V8 --- HV["主機虛擬網卡"] --- PC["主機"]
```

- VM 可以上網，但外面的電腦連不進來（要另外設 port forwarding）。
- 預設有 DHCP 自動發 IP，最省事。
- 只能有一台 NAT 交換機。

## 三種比較

| | Bridged | Host-only | NAT |
| --- | --- | --- | --- |
| VM 上網 | 可以 | 不行 | 可以 |
| 外面連得到 VM | 可以 | 不行 | 預設不行 |
| VM 和主機互通 | 可以 | 可以 | 可以 |
| IP 從哪來 | 實體區網 | VMware DHCP 或手動 | VMware DHCP |
| 預設交換機 | VMnet0 | VMnet1 | VMnet8 |

也可以自己組合多台 VMnet，例如用兩個防火牆 VM 隔出內網、DMZ、外網，做客製化的網路架構。

## 實驗：建立 VMnet10

vSphere 實驗的所有機器都放在一個自建的 Host-only 網段。

1. **Edit → Virtual Network Editor → Add Network**，選 VMnet10（0～19 都可以自選）。
2. 類型選 **Host-only**。
3. 勾選「Connect a host virtual adapter to this network」，主機會多一張 VMware Network Adapter VMnet10。
4. **不勾** DHCP（實驗的 IP 全部手動設定）。
5. Subnet IP 填 `192.168.216.0`，遮罩 `255.255.255.0` → Apply → OK。
6. 到 Windows 的「網路和共用中心」確認多了 VMnet10 這張網卡。

另外在 **Edit → Preferences**：

- **Workspace**：設定 VM 檔案預設放哪個資料夾，方便集中管理。
- **Updates**：實驗期間先取消自動更新 Workstation 和 VMware Tools。

## 延伸閱讀

- [[文章/VMware/2026-12-20 實驗環境：AD 與 DNS|實驗環境：AD 與 DNS]]：接著建立第一台 VM
- [[文章/VMware/2026-12-20 vSphere 標準交換器|vSphere 標準交換器]]：ESXi 裡面的虛擬網路
