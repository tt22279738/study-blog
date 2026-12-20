---
title: VMware
date: 2026-12-20
---

VMware 虛擬化的課堂筆記：從虛擬化概念、Workstation 網路，到用 vSphere（ESXi + vCenter）建立共用儲存並做 vMotion。

```mermaid
flowchart LR
  A["虛擬化概念"] --> B["Workstation 網路"] --> C["AD 與 DNS"] --> D["ESXi 與 vCenter"] --> E["標準交換器"] --> F["儲存與 iSCSI"] --> G["vMotion"]
```

## 觀念

- [[文章/VMware/2026-12-20 VMware 手寫筆記|VMware 手寫筆記]]：我的上課筆記重製，虛擬化資料中心、vSphere、虛擬網路、AD 與 DNS
1. [[文章/VMware/2026-12-20 虛擬化與 vSphere 概念|虛擬化與 vSphere 概念]]：SaaS／PaaS／IaaS、全虛擬化與半虛擬化、ESXi 與 vCenter
2. [[文章/VMware/2026-12-20 Workstation 網路模式|Workstation 網路模式]]：Bridged、Host-only、NAT
3. [[文章/VMware/2026-12-20 雙層虛擬化|雙層虛擬化]]：VM 裡跑 ESXi，關掉 VBS 與 Device Guard

## vSphere 6.7 實驗

4. [[文章/VMware/2026-12-20 實驗環境：AD 與 DNS|實驗環境：AD 與 DNS]]：架構、IP 規劃、網域控制站、DNS 正反向
5. [[文章/VMware/2026-12-20 實驗環境：ESXi 與 vCenter|實驗環境：ESXi 與 vCenter]]：DCUI、安裝 vCenter、SSO、資料中心
6. [[文章/VMware/2026-12-20 vSphere 標準交換器|vSphere 標準交換器]]：連接埠群組、VMkernel、容錯移轉順序
7. [[文章/VMware/2026-12-20 儲存與 iSCSI|儲存與 iSCSI]]：SAN／NAS、VMFS／RDM、StarWind 共用儲存
8. [[文章/VMware/2026-12-20 vMotion 移轉|vMotion 移轉]]：Storage vMotion 與 vMotion

## vSphere 7

9. [[文章/VMware/2026-12-20 ESXi 7 與 vCSA 部署|ESXi 7 與 vCSA 部署]]：用 Workstation 模擬 ESXi 7，部署 vCSA
