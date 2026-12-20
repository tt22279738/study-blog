---
title: 實驗環境：ESXi 與 vCenter
date: 2026-12-20
description: 建立兩台 ESXi 並用 DCUI 設定管理網路，建立 vCenter Server 並加入網域，再用 vSphere Client 建資料中心、加入主機
tags: [VMware, 虛擬化]
---

接續[[文章/VMware/2026-12-20 實驗環境：AD 與 DNS|實驗環境：AD 與 DNS]]，這篇建立兩台 ESXi 和一台 vCenter，最後用 vCenter 把兩台 ESXi 管起來。

## 建立 ESXi VM

建立方式跟 ad2016 一樣，不同的地方：

| 項目 | 設定 |
| --- | --- |
| 硬碟 | 40 GB |
| 虛擬化 | **一定要勾** Virtualize Intel VT-x/EPT or AMD-V/RVI |
| 網卡 | **6 張**，全部 Custom：VMnet10（Host-only） |

為什麼要 6 張網卡：之後在 ESXi 裡會分給不同用途（管理、VM 網路、iSCSI、vMotion），見[[文章/VMware/2026-12-20 vSphere 標準交換器|vSphere 標準交換器]]。

ESXi 是**裸機安裝**的作業系統（Type-1 Hypervisor）；vCenter 則是裝在 Windows 或 Linux 上的應用程式。

## DCUI 設定管理網路

ESXi 開機後的黃灰色畫面就是 **DCUI**（Direct Console User Interface），只能做基本設定。按 **F2**，用 root 和安裝時設的密碼登入。

**Configure Management Network**：

| 項目 | esxi01 | esxi02 |
| --- | --- | --- |
| Network Adapters | vmnic0（管理用） | vmnic0 |
| IPv4 | 靜態 192.168.216.101 | 靜態 192.168.216.102 |
| 遮罩 | 255.255.255.0 | 255.255.255.0 |
| Default Gateway | 192.168.216.1 | 192.168.216.1 |
| IPv6 | Disable | Disable |
| DNS Server | 192.168.216.100 | 192.168.216.100 |
| Hostname | esxi01.vmlab16.local | esxi02.vmlab16.local |

Esc 離開時按 **Y** 套用並重新開機，再用 **Test Management Network** 測試 ping 閘道和 DNS，全部 OK 就成功。

## 建立 vc 這台 VM

vCenter 很吃資源，建議獨立一台，而且要裝在 **Server 版** Windows（家用版、專業版不行）。這裡用 Tiny 規模：

| 項目 | 設定 |
| --- | --- |
| VM 名稱 | vc |
| 硬碟 | 300 GB |
| 記憶體 | 10 GB |
| CPU | 1 顆 × 2 核心，勾選 VT |
| 網卡 | VMnet10（Host-only） |

基本設定跟 ad2016 一樣（關防火牆、時區、Administrator 密碼），IP 設：

| 項目 | 值 |
| --- | --- |
| IP | 192.168.216.250 |
| 遮罩 | 255.255.255.0 |
| 預設閘道 | 192.168.216.1 |
| 慣用 DNS | 192.168.216.100 |

**加入網域**：伺服器管理員 → 電腦名稱 → 變更

- 電腦名稱：vc，「其他」裡的 DNS 尾碼填 `vmlab16.local`
- 成員隸屬：網域 `vmlab16.local`，輸入網域 Administrator 密碼
- 重新開機後，用「其他使用者」登入：`vmlab16\administrator`

## 用瀏覽器管理 ESXi

每台 ESXi 都有自己的網頁管理介面：

```text /192.168.216.101/ /192.168.216.102/
https://192.168.216.101/ui
https://192.168.216.102/ui
```

帳號 root。要改用 FQDN（esxi01.vmlab16.local）連線時，Windows 主機必須查得到實驗的 DNS。主機原本的 DNS 是 8.8.8.8，查不到 `vmlab16.local`，有兩種解法：

1. 把主機 VMnet10 網卡的 DNS 改成 192.168.216.100。
2. 編輯 `C:\Windows\System32\drivers\etc\hosts`，手動加上：

```text /vmlab16.local/
192.168.216.100 ad2016.vmlab16.local
192.168.216.101 esxi01.vmlab16.local
192.168.216.102 esxi02.vmlab16.local
192.168.216.250 vc.vmlab16.local
```

**ESXi 加入 AD**：管理 → 安全性和使用者 → 驗證 → 加入網域，網域 `vmlab16.local`、使用者 administrator。成功後顯示「Active Directory 已啟用：是」。兩台都要做。

## 安裝 vCenter Server

在 vc 掛載 vCenter 6.7 的 ISO（記得勾 Connect），執行 vSphere 安裝程式。

| 步驟 | 選擇 |
| --- | --- |
| 部署類型 | **內嵌式**（Embedded） |
| 系統名稱 | FQDN：`vc.vmlab16.local`（要對得上 DNS 和 AD） |
| SSO 網域 | `vsphere.local`（預設），設定 SSO 密碼 |
| 服務帳戶 | 指定使用者服務帳戶：`VMLAB16\administrator` |
| 資料庫 | 內嵌式資料庫 |
| 連接埠、目錄 | 預設 |
| 客戶經驗改進計畫 | 不勾 |

**兩種部署類型**

| | 內嵌式（Embedded） | 外部（External） |
| --- | --- | --- |
| PSC 和 vCenter | 裝在同一台 | 分開兩台 |
| 適合 | 中小型 | 大型企業 |

PSC（Platform Services Controller）負責 SSO 單一登入、授權、憑證等驗證服務。

**服務帳戶的權限錯誤**

指定 `VMLAB16\administrator` 當服務帳戶時會失敗，因為這個帳號除了要是本機管理員，還要有「**以服務方式登入**」的權限：

`gpedit.msc` → 電腦設定 → Windows 設定 → 安全性設定 → 本機原則 → 使用者權限指派 → **以服務方式登入** → 新增使用者 administrator（位置選 vmlab16.local）

設好再回安裝程式重試就會過。

## 登入 vSphere Client

瀏覽器輸入 vc 的 IP 或 `https://vc.vmlab16.local`，用 `administrator@vsphere.local` 登入。

6.7 新版是 HTML5 的 vSphere Client；舊版的 vSphere Web Client（Flex）需要 Flash，現在的瀏覽器已經不支援，用新版就好。

**讓網域管理員也能管 vCenter**

1. 功能表 → 系統管理 → Single Sign On → 組態 → **身分識別來源** → 新增：類型 Active Directory、網域 `vmlab16.local`、使用機器帳戶。
2. 主機和叢集 → 權限 → **+**：網域選 vmlab16.local，使用者選 Administrator，角色給系統管理員。
3. 系統管理 → Single Sign On → 使用者和群組 → 群組 **Administrators** → 新增成員 vmlab16.local 的 Administrator。

之後登出，改用 `vmlab16\administrator` 登入，看得到系統組態就代表權限設定成功。

## 建立資料中心、加入主機

```mermaid
flowchart TB
  VC["vc.vmlab16.local"] --> DC["資料中心 dc"]
  DC --> H1["esxi01.vmlab16.local"]
  DC --> H2["esxi02.vmlab16.local"]
```

1. 左邊 `vc.vmlab16.local` 右鍵 → **新增資料中心**，命名 `dc`。
2. `dc` 右鍵 → **新增主機**：主機名稱填 FQDN `esxi01.vmlab16.local`，帳號 root。
3. 憑證警告按 Yes，授權、鎖定模式用預設，VM 位置選 dc → Finish。
4. esxi02 用同樣方法加入。

點 dc 看到 esxi01、esxi02 兩台就完成了。

## 延伸閱讀

- [[文章/VMware/2026-12-20 雙層虛擬化|雙層虛擬化]]：ESXi VM 要勾 VT 的原因
- [[文章/VMware/2026-12-20 vSphere 標準交換器|vSphere 標準交換器]]：下一步，設定 ESXi 的網路
