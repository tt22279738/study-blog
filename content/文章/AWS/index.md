---
title: AWS
date: 2026-12-21
---

Amazon AWS 的實作筆記。用新版 AWS 專案帳號，替一個「新事業部」把課程網站搬上雲：建專案、邀成員、把網站包成容器、照片放 S3、規劃 VPC，接著部署到 EC2、做監控和稽核，最後把資源清乾淨。

```mermaid
flowchart LR
  A["1 建立專案"] --> B["2 邀請成員"] --> C["3 教材同步"] --> D["4 S3"] --> E["5 VPC"] --> F["6 EC2"] --> G["7 資源監控"] --> H["8 Log 監控"] --> I["9 稽核調查"] --> J["10 收尾"]
  classDef done fill:#3fb95022,stroke:#3fb950
  class A,B,C,D,E,F,G,H,I,J done
```

## 主控台實作：企業新事業部上雲

1. [[文章/AWS/2026-12-21 建立專案與預算|建立專案與預算]]：專案 course-site、區域、免費方案與抵用金、每月 5 美元預算
2. [[文章/AWS/2026-12-21 邀請團隊成員|邀請團隊成員]]：團隊頁、成員權限、邀請狀態
3. [[文章/AWS/2026-12-21 Codespaces 與 Docker|Codespaces 與 Docker]]：從 GitHub 開雲端開發環境，把網站包成容器
4. [[文章/AWS/2026-12-21 S3 儲存貯體|S3 儲存貯體]]：Bucket 與 Object、三種加密、儲存類別，建儲存貯體、上傳照片、確認外面看不到
5. [[文章/AWS/2026-12-21 VPC 與安全群組|VPC 與安全群組]]：VPC、CIDR、子網路、路由表、AZ、安全群組觀念，自建 VPC 與安全群組
6. [[文章/AWS/2026-12-21 部署到 EC2|部署到 EC2]]：EC2 名詞與細節（IP、租賃、規格、硬碟）、IAM 角色、開 EC2 自動架網站、Instance Connect、https 踩坑
7. [[文章/AWS/2026-12-21 資源監控|資源監控]]：SNS 通知、CPU 與狀態檢查警示、Synthetics 金絲雀
8. [[文章/AWS/2026-12-21 Log 監控|Log 監控]]：CloudWatch 監控架構、Agent 資安風險、CloudWatch 代理程式、日誌群組、Logs Insights、錯誤數警示
9. [[文章/AWS/2026-12-21 稽核與事件調查|稽核與事件調查]]：從警報一路查到 CloudTrail，找出誰改了安全群組；補充 AWS Config
10. [[文章/AWS/2026-12-21 課程收尾|課程收尾]]：照相依順序把資源刪乾淨，只留預算

