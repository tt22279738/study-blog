---
title: Linux Server 課程架構與系統母機
date: 2026-12-31
description: Linux Server 第一單元：伺服器管理在管什麼、建置前要規劃什麼，整門課要架的網路長什麼樣子，以及先做一台系統母機再複製出所有伺服器
tags: [Linux, Linux/伺服器, 虛擬化]
---

這門課用虛擬機器架出一間小公司的網路：防火牆、DHCP、DNS、網站、入侵防禦、日誌分析、儲存、監控、備份。這一篇先看全貌，再準備後面每一台都會用到的「系統母機」。

## 整門課要架的東西

<div class="ls-arch"><style>.ls-arch{container-type:inline-size;text-align:center;margin:1rem 0}.ls-d{display:none}.ls-m{text-align:left;line-height:1.45}.ls-card,.lc-card{text-decoration:none!important}.ls-card{background:none!important}.ls-card .ls-bg{transition:stroke-width .15s,stroke-opacity .15s}.ls-card:hover .ls-bg,.ls-card:focus-visible .ls-bg{stroke-width:2.6;stroke-opacity:1}.ls-flow:not([stroke-dasharray]){stroke-dasharray:7 5;animation:lsf 1.4s linear infinite}@keyframes lsf{to{stroke-dashoffset:-24}}.lc-net{display:flex;align-items:center;justify-content:center;gap:8px;width:fit-content;margin:0 auto;padding:8px 18px;border:1.5px solid #7d859099;border-radius:99px;background:var(--light);color:var(--dark);font-weight:700;font-size:15px}.lc-zone{border:1px solid color-mix(in srgb,var(--c) 42%,transparent);border-radius:16px;background:color-mix(in srgb,var(--c) 6%,transparent);padding:12px}.lc-out{border-style:dashed}.lc-zt{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 10px;margin:0 2px 10px}.lc-zt b{color:var(--c);font-size:16px}.lc-zt span{color:var(--darkgray);font-size:12.5px}.lc-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}.lc-gt{display:flex;align-items:center;gap:8px;margin:16px 2px 8px;color:var(--c);font-weight:700;font-size:13px}.lc-zt+.lc-gt{margin-top:4px}.lc-gt::after{content:"";flex:1;height:1px;background:color-mix(in srgb,var(--c) 35%,transparent)}.lc-card{display:flex!important;align-items:center;gap:11px;min-width:0;padding:10px 12px!important;border:1px solid color-mix(in srgb,var(--c) 50%,transparent);border-radius:12px!important;background:var(--light)!important;transition:border-color .15s,box-shadow .15s}.lc-card:hover,.lc-card:focus-visible,.lc-card:active{border-color:var(--c);box-shadow:0 0 0 1px var(--c)}.lc-ic{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:10px;background:color-mix(in srgb,var(--c) 15%,transparent)}.lc-ic svg,.lc-net svg{display:block;margin:0;flex:none}.lc-tx{flex:1;min-width:0;display:flex;flex-direction:column}.lc-n{color:var(--dark);font-weight:700;font-size:15px;overflow-wrap:anywhere}.lc-d{color:var(--darkgray);font-weight:400;font-size:13px}.lc-r{flex:none;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:4px}.lc-no{display:flex;gap:4px}.lc-no b{display:grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:var(--c);color:#fff;font-size:11.5px;line-height:1}.lc-ip{padding:1px 8px;border-radius:9px;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);font-family:var(--codeFont);font-weight:700;font-size:12px}.lc-note{margin:8px 2px 0;padding-left:10px;border-left:3px solid var(--c);color:var(--darkgray);font-size:12.5px}.lc-ar{display:flex;flex-direction:column;align-items:center;padding:4px 0}.lc-ar i{display:block;width:2px;height:12px;background:var(--c)}.lc-ar .lc-end{position:relative;height:14px;margin-bottom:4px}.lc-end::after{content:"";position:absolute;left:-4px;bottom:-4px;border:5px solid transparent;border-top:7px solid var(--c);border-bottom:0}.lc-ar span{margin:3px 0;padding:2px 12px;border-radius:99px;background:color-mix(in srgb,var(--c) 13%,var(--light));color:var(--c);font-weight:700;font-size:12.5px;text-align:center}@container (max-width:300px){.lc-zone{padding:9px}.lc-card{gap:9px;padding:9px!important}.lc-ic{width:32px;height:32px}.lc-n{font-size:14px;letter-spacing:-.2px}.lc-d{font-size:12.5px}.lc-ip{padding:1px 6px;font-size:11.5px}}@container (min-width:500px){.lc-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.lc-wide{grid-column:1/-1}.lc-zone{padding:16px}}@container (min-width:720px){.ls-d{display:inline}.ls-m{display:none}}@media(prefers-reduced-motion:reduce){.ls-flow{animation:none!important}}</style><svg class="ls-d" viewBox="0 0 760 568" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:760px;font-family:inherit" role="img" aria-label="Linux Server 課程架構圖"><defs><marker id="dg" viewBox="0 0 10 10" refX="8.500" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#16a34a"/></marker><marker id="dr" viewBox="0 0 10 10" refX="8.500" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e5484d"/></marker><marker id="db" viewBox="0 0 10 10" refX="8.500" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#3b82f6"/></marker><marker id="dp" viewBox="0 0 10 10" refX="8.500" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8b5cf6"/></marker></defs><rect x="265.0" y="8" width="230" height="38" rx="19" fill="var(--light)" stroke="#7d8590" stroke-opacity=".6" stroke-width="1.3"/><g transform="translate(280.0 18) scale(.75)" fill="none" stroke="#7d8590" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></g><text x="391" y="32" text-anchor="middle" style="font-size:12.5px;font-weight:700;fill:var(--dark)">網際網路・外部使用者</text><rect x="12" y="82" width="736" height="138" rx="16" fill="#e5484d" fill-opacity=".06" stroke="#e5484d" stroke-opacity=".4" stroke-dasharray="5 5"/><text x="28" y="105" text-anchor="start" style="font-size:13px;font-weight:700;fill:#e5484d">對外的門口</text><text x="732" y="105" text-anchor="end" style="font-size:11px;font-weight:400;fill:var(--darkgray)">一張網卡接外面，一張接裡面</text><rect x="12" y="276" width="736" height="284" rx="16" fill="#3b82f6" fill-opacity=".06" stroke="#3b82f6" stroke-opacity=".4"/><text x="28" y="299" text-anchor="start" style="font-size:13px;font-weight:700;fill:#3b82f6">內部網路</text><text x="146" y="299" text-anchor="middle" style="font-size:11px;font-weight:400;fill:var(--darkgray);font-family:var(--codeFont)">192.168.100.0/24</text><path d="M330 46V64H112V123" fill="none" stroke="#e5484d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" marker-end="url(#dr)"/><path d="M365 46V70H292V123" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" marker-end="url(#db)"/><path d="M430 46V64H562V123" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" marker-end="url(#dg)"/><path d="M112 202V273" fill="none" stroke="#e5484d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" marker-end="url(#dr)"/><path d="M292 202V273" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" marker-end="url(#db)"/><path d="M562 202V248H472V315" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" marker-end="url(#dg)"/><path d="M562 202V248H652V315" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" marker-end="url(#dg)"/><path d="M644 164H741V488H736" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" stroke-dasharray="4 4" marker-end="url(#dp)"/><path d="M652 394V420H472V397" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ls-flow" stroke-dasharray="4 4" marker-end="url(#dg)"/><a href="/文章/linux/linux-server/2026-12-31-pfsense-防火牆" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="pfSense：防火牆・閘道器"><title>pfSense：防火牆・閘道器</title><rect class="ls-bg" x="30" y="126" width="164" height="76" rx="11" fill="var(--light)" stroke="#e5484d" stroke-opacity=".55" stroke-width="1.3"/><rect x="40" y="137" width="28" height="28" rx="8" fill="#e5484d" fill-opacity=".15"/><g transform="translate(45 142) scale(.75)" fill="none" stroke="#e5484d" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/></g><text x="75" y="156" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">pfSense</text><text x="41" y="184" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">防火牆・閘道器</text><rect x="151" y="171" width="36" height="18" rx="9" fill="#e5484d" fill-opacity=".13"/><text x="169.0" y="184" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#e5484d;font-family:var(--codeFont)">.254</text><circle cx="182" cy="126" r="9.500" fill="#e5484d" stroke="var(--light)" stroke-width="2"/><text x="182" y="129.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">2</text></a><a href="/文章/linux/linux-server/2026-12-31-dns-伺服器與-bind" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="dns-server：BIND・網址查 IP"><title>dns-server：BIND・網址查 IP</title><rect class="ls-bg" x="210" y="126" width="164" height="76" rx="11" fill="var(--light)" stroke="#3b82f6" stroke-opacity=".55" stroke-width="1.3"/><rect x="220" y="137" width="28" height="28" rx="8" fill="#3b82f6" fill-opacity=".15"/><g transform="translate(225 142) scale(.75)" fill="none" stroke="#3b82f6" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 8h6M9 12h6M9 16h3"/></g><text x="255" y="156" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">dns-server</text><text x="221" y="184" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">BIND・網址查 IP</text><rect x="331" y="171" width="36" height="18" rx="9" fill="#3b82f6" fill-opacity=".13"/><text x="349.0" y="184" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#3b82f6;font-family:var(--codeFont)">.21</text><circle cx="362" cy="126" r="9.500" fill="#3b82f6" stroke="var(--light)" stroke-width="2"/><text x="362" y="129.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">4</text></a><a href="/文章/linux/linux-server/2026-12-31-nginx-網站與反向代理" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="web-server0：反向代理・fail2ban"><title>web-server0：反向代理・fail2ban</title><rect class="ls-bg" x="480" y="126" width="164" height="76" rx="11" fill="var(--light)" stroke="#16a34a" stroke-opacity=".55" stroke-width="1.3"/><rect x="490" y="137" width="28" height="28" rx="8" fill="#16a34a" fill-opacity=".15"/><g transform="translate(495 142) scale(.75)" fill="none" stroke="#16a34a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2.500"/><circle cx="19" cy="5.500" r="2.500"/><circle cx="19" cy="18.500" r="2.500"/><path d="M7.500 12h4l5-5.500M11.500 12l5 5.500"/></g><text x="525" y="156" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">web-server0</text><text x="491" y="184" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">反向代理・fail2ban</text><rect x="601" y="171" width="36" height="18" rx="9" fill="#16a34a" fill-opacity=".13"/><text x="619.0" y="184" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#16a34a;font-family:var(--codeFont)">.30</text><circle cx="632" cy="126" r="9.500" fill="#16a34a" stroke="var(--light)" stroke-width="2"/><text x="632" y="129.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">6</text><circle cx="611" cy="126" r="9.500" fill="#16a34a" stroke="var(--light)" stroke-width="2"/><text x="611" y="129.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">5</text></a><a href="/文章/linux/linux-server/2026-12-31-dhcp-伺服器" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="dhcp-server：自動發 IP"><title>dhcp-server：自動發 IP</title><rect class="ls-bg" x="30" y="318" width="164" height="76" rx="11" fill="var(--light)" stroke="#3b82f6" stroke-opacity=".55" stroke-width="1.3"/><rect x="40" y="329" width="28" height="28" rx="8" fill="#3b82f6" fill-opacity=".15"/><g transform="translate(45 334) scale(.75)" fill="none" stroke="#3b82f6" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.500"/></g><text x="75" y="348" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">dhcp-server</text><text x="41" y="376" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">自動發 IP</text><rect x="151" y="363" width="36" height="18" rx="9" fill="#3b82f6" fill-opacity=".13"/><text x="169.0" y="376" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#3b82f6;font-family:var(--codeFont)">.11</text><circle cx="182" cy="318" r="9.500" fill="#3b82f6" stroke="var(--light)" stroke-width="2"/><text x="182" y="321.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">3</text></a><a href="/文章/linux/linux-server/2026-12-31-dhcp-伺服器" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="client1、client2：測試用的電腦"><title>client1、client2：測試用的電腦</title><rect class="ls-bg" x="210" y="318" width="164" height="76" rx="11" fill="var(--light)" stroke="#7d8590" stroke-opacity=".55" stroke-width="1.3"/><rect x="220" y="329" width="28" height="28" rx="8" fill="#7d8590" fill-opacity=".15"/><g transform="translate(225 334) scale(.75)" fill="none" stroke="#7d8590" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M8 20h8M12 16v4"/></g><text x="255" y="348" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">client1、client2</text><text x="221" y="376" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">測試用的電腦</text><rect x="329" y="363" width="38" height="18" rx="9" fill="#7d8590" fill-opacity=".13"/><text x="348.0" y="376" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#7d8590;font-family:var(--codeFont)">DHCP</text></a><a href="/文章/linux/linux-server/2026-12-31-nginx-網站與反向代理" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="web-server1：Nginx・PHP"><title>web-server1：Nginx・PHP</title><rect class="ls-bg" x="390" y="318" width="164" height="76" rx="11" fill="var(--light)" stroke="#16a34a" stroke-opacity=".55" stroke-width="1.3"/><rect x="400" y="329" width="28" height="28" rx="8" fill="#16a34a" fill-opacity=".15"/><g transform="translate(405 334) scale(.75)" fill="none" stroke="#16a34a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.500 6.500h.01M9.500 6.500h.01"/></g><text x="435" y="348" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">web-server1</text><text x="401" y="376" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">Nginx・PHP</text><rect x="511" y="363" width="36" height="18" rx="9" fill="#16a34a" fill-opacity=".13"/><text x="529.0" y="376" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#16a34a;font-family:var(--codeFont)">.31</text><circle cx="542" cy="318" r="9.500" fill="#16a34a" stroke="var(--light)" stroke-width="2"/><text x="542" y="321.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">5</text></a><a href="/文章/linux/linux-server/2026-12-31-nginx-網站與反向代理" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="web-server2：Nginx・PHP"><title>web-server2：Nginx・PHP</title><rect class="ls-bg" x="570" y="318" width="164" height="76" rx="11" fill="var(--light)" stroke="#16a34a" stroke-opacity=".55" stroke-width="1.3"/><rect x="580" y="329" width="28" height="28" rx="8" fill="#16a34a" fill-opacity=".15"/><g transform="translate(585 334) scale(.75)" fill="none" stroke="#16a34a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.500 6.500h.01M9.500 6.500h.01"/></g><text x="615" y="348" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">web-server2</text><text x="581" y="376" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">Nginx・PHP</text><rect x="691" y="363" width="36" height="18" rx="9" fill="#16a34a" fill-opacity=".13"/><text x="709.0" y="376" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#16a34a;font-family:var(--codeFont)">.32</text><circle cx="722" cy="318" r="9.500" fill="#16a34a" stroke="var(--light)" stroke-width="2"/><text x="722" y="321.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">5</text></a><a href="/文章/linux/linux-server/2026-12-31-xigmanas-儲存與-raid" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="storage-server：XigmaNAS・RAID"><title>storage-server：XigmaNAS・RAID</title><rect class="ls-bg" x="30" y="450" width="164" height="76" rx="11" fill="var(--light)" stroke="#e07b1a" stroke-opacity=".55" stroke-width="1.3"/><rect x="40" y="461" width="28" height="28" rx="8" fill="#e07b1a" fill-opacity=".15"/><g transform="translate(45 466) scale(.75)" fill="none" stroke="#e07b1a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/></g><text x="75" y="480" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">storage-server</text><text x="41" y="508" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">XigmaNAS・RAID</text><rect x="151" y="495" width="36" height="18" rx="9" fill="#e07b1a" fill-opacity=".13"/><text x="169.0" y="508" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#e07b1a;font-family:var(--codeFont)">.51</text><circle cx="182" cy="450" r="9.500" fill="#e07b1a" stroke="var(--light)" stroke-width="2"/><text x="182" y="453.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">8</text></a><a href="/文章/linux/linux-server/2026-12-31-librenms-監控" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="sensor-server：LibreNMS 監控"><title>sensor-server：LibreNMS 監控</title><rect class="ls-bg" x="210" y="450" width="164" height="76" rx="11" fill="var(--light)" stroke="#8b5cf6" stroke-opacity=".55" stroke-width="1.3"/><rect x="220" y="461" width="28" height="28" rx="8" fill="#8b5cf6" fill-opacity=".15"/><g transform="translate(225 466) scale(.75)" fill="none" stroke="#8b5cf6" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></g><text x="255" y="480" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">sensor-server</text><text x="221" y="508" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">LibreNMS 監控</text><rect x="331" y="495" width="36" height="18" rx="9" fill="#8b5cf6" fill-opacity=".13"/><text x="349.0" y="508" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#8b5cf6;font-family:var(--codeFont)">.71</text><circle cx="362" cy="450" r="9.500" fill="#8b5cf6" stroke="var(--light)" stroke-width="2"/><text x="362" y="453.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">9</text></a><a href="/文章/linux/linux-server/2026-12-31-webmin-與-clonezilla-備份" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="管理與備份：Webmin・Clonezilla"><title>管理與備份：Webmin・Clonezilla</title><rect class="ls-bg" x="390" y="450" width="164" height="76" rx="11" fill="var(--light)" stroke="#e07b1a" stroke-opacity=".55" stroke-width="1.3"/><rect x="400" y="461" width="28" height="28" rx="8" fill="#e07b1a" fill-opacity=".15"/><g transform="translate(405 466) scale(.75)" fill="none" stroke="#e07b1a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></g><text x="435" y="480" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">管理與備份</text><text x="401" y="508" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">Webmin・Clonezilla</text><circle cx="542" cy="450" r="9.500" fill="#e07b1a" stroke="var(--light)" stroke-width="2"/><text x="542" y="453.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">10</text></a><a href="/文章/linux/linux-server/2026-12-31-goaccess-日誌分析" data-router-ignore="true" data-no-popover="true" class="ls-card" aria-label="analysis-server：GoAccess 日誌"><title>analysis-server：GoAccess 日誌</title><rect class="ls-bg" x="570" y="450" width="164" height="76" rx="11" fill="var(--light)" stroke="#8b5cf6" stroke-opacity=".55" stroke-width="1.3"/><rect x="580" y="461" width="28" height="28" rx="8" fill="#8b5cf6" fill-opacity=".15"/><g transform="translate(585 466) scale(.75)" fill="none" stroke="#8b5cf6" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6"/></g><text x="615" y="480" text-anchor="start" style="font-size:12.5px;font-weight:700;fill:var(--dark)">analysis-server</text><text x="581" y="508" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--darkgray)">GoAccess 日誌</text><rect x="691" y="495" width="36" height="18" rx="9" fill="#8b5cf6" fill-opacity=".13"/><text x="709.0" y="508" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#8b5cf6;font-family:var(--codeFont)">.61</text><circle cx="722" cy="450" r="9.500" fill="#8b5cf6" stroke="var(--light)" stroke-width="2"/><text x="722" y="453.8" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#fff">7</text></a><rect x="63.0" y="238" width="98" height="17" rx="5" fill="var(--light)" fill-opacity=".92"/><text x="112.0" y="250.8" text-anchor="middle" style="font-size:11px;font-weight:600;fill:#e5484d">上網、通訊埠轉發</text><rect x="254.0" y="238" width="76" height="17" rx="5" fill="var(--light)" fill-opacity=".92"/><text x="292.0" y="250.8" text-anchor="middle" style="font-size:11px;font-weight:600;fill:#3b82f6">回答網址查詢</text><rect x="524.0" y="240" width="76" height="17" rx="5" fill="var(--light)" fill-opacity=".92"/><text x="562.0" y="252.8" text-anchor="middle" style="font-size:11px;font-weight:600;fill:#16a34a">輪流分配流量</text><rect x="495.4" y="412" width="133.2" height="17" rx="5" fill="var(--light)" fill-opacity=".92"/><text x="562.0" y="424.8" text-anchor="middle" style="font-size:11px;font-weight:600;fill:#16a34a">每 10 分鐘 rsync 同步</text><rect x="662.1" y="174" width="67.8" height="17" rx="5" fill="var(--light)" fill-opacity=".92"/><text x="696.0" y="186.8" text-anchor="middle" style="font-size:11px;font-weight:600;fill:#8b5cf6">NFS 讀日誌</text><text x="30" y="547" text-anchor="start" style="font-size:11px;font-weight:400;fill:var(--gray)">sensor-server 用 SNMP 和 ping 監控所有主機</text></svg><div class="ls-m"><div class="lc-net"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#7d8590" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><span>網際網路・外部使用者</span></div><div class="lc-ar" style="--c:#7d8590"><i></i><i class="lc-end"></i></div><div class="lc-zone lc-out" style="--c:#e5484d"><div class="lc-zt"><b>對外的門口</b><span>一張網卡接外面，一張接裡面</span></div><div class="lc-grid"><a href="/文章/linux/linux-server/2026-12-31-pfsense-防火牆" data-no-popover="true" class="lc-card" style="--c:#e5484d"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#e5484d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/></svg></span><span class="lc-tx"><span class="lc-n">pfSense</span><span class="lc-d">防火牆・閘道器</span></span><span class="lc-r"><span class="lc-no"><b>2</b></span><span class="lc-ip">.254</span></span></a><a href="/文章/linux/linux-server/2026-12-31-dns-伺服器與-bind" data-no-popover="true" class="lc-card" style="--c:#3b82f6"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg></span><span class="lc-tx"><span class="lc-n">dns-server</span><span class="lc-d">BIND・網址查 IP</span></span><span class="lc-r"><span class="lc-no"><b>4</b></span><span class="lc-ip">.21</span></span></a><a href="/文章/linux/linux-server/2026-12-31-nginx-網站與反向代理" data-no-popover="true" class="lc-card lc-wide" style="--c:#16a34a"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="2.500"/><circle cx="19" cy="5.500" r="2.500"/><circle cx="19" cy="18.500" r="2.500"/><path d="M7.500 12h4l5-5.500M11.500 12l5 5.500"/></svg></span><span class="lc-tx"><span class="lc-n">web-server0</span><span class="lc-d">反向代理・fail2ban</span></span><span class="lc-r"><span class="lc-no"><b>5</b><b>6</b></span><span class="lc-ip">.30</span></span></a></div></div><div class="lc-ar" style="--c:#16a34a"><i></i><span>web-server0 把流量輪流分給兩台網站</span><i class="lc-end"></i></div><div class="lc-zone" style="--c:#3b82f6"><div class="lc-zt"><b>內部網路</b><span>192.168.100.0/24</span></div><div class="lc-gt" style="--c:#16a34a">網站</div><div class="lc-grid"><a href="/文章/linux/linux-server/2026-12-31-nginx-網站與反向代理" data-no-popover="true" class="lc-card" style="--c:#16a34a"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.500 6.500h.01M9.500 6.500h.01"/></svg></span><span class="lc-tx"><span class="lc-n">web-server1</span><span class="lc-d">Nginx・PHP</span></span><span class="lc-r"><span class="lc-no"><b>5</b></span><span class="lc-ip">.31</span></span></a><a href="/文章/linux/linux-server/2026-12-31-nginx-網站與反向代理" data-no-popover="true" class="lc-card" style="--c:#16a34a"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.500 6.500h.01M9.500 6.500h.01"/></svg></span><span class="lc-tx"><span class="lc-n">web-server2</span><span class="lc-d">Nginx・PHP</span></span><span class="lc-r"><span class="lc-no"><b>5</b></span><span class="lc-ip">.32</span></span></a></div><div class="lc-note" style="--c:#16a34a">web-server2 每 10 分鐘用 rsync 同步 web-server1 的網頁</div><div class="lc-gt" style="--c:#3b82f6">連線基礎</div><div class="lc-grid"><a href="/文章/linux/linux-server/2026-12-31-dhcp-伺服器" data-no-popover="true" class="lc-card" style="--c:#3b82f6"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.500"/></svg></span><span class="lc-tx"><span class="lc-n">dhcp-server</span><span class="lc-d">自動發 IP</span></span><span class="lc-r"><span class="lc-no"><b>3</b></span><span class="lc-ip">.11</span></span></a><a href="/文章/linux/linux-server/2026-12-31-dhcp-伺服器" data-no-popover="true" class="lc-card" style="--c:#7d8590"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#7d8590" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M8 20h8M12 16v4"/></svg></span><span class="lc-tx"><span class="lc-n">client1、client2</span><span class="lc-d">測試用的電腦</span></span><span class="lc-r"><span class="lc-no"></span><span class="lc-ip">DHCP</span></span></a></div><div class="lc-gt" style="--c:#8b5cf6">監控與日誌</div><div class="lc-grid"><a href="/文章/linux/linux-server/2026-12-31-goaccess-日誌分析" data-no-popover="true" class="lc-card" style="--c:#8b5cf6"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6"/></svg></span><span class="lc-tx"><span class="lc-n">analysis-server</span><span class="lc-d">GoAccess 日誌</span></span><span class="lc-r"><span class="lc-no"><b>7</b></span><span class="lc-ip">.61</span></span></a><a href="/文章/linux/linux-server/2026-12-31-librenms-監控" data-no-popover="true" class="lc-card" style="--c:#8b5cf6"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg></span><span class="lc-tx"><span class="lc-n">sensor-server</span><span class="lc-d">LibreNMS 監控</span></span><span class="lc-r"><span class="lc-no"><b>9</b></span><span class="lc-ip">.71</span></span></a></div><div class="lc-note" style="--c:#8b5cf6">analysis-server 用 NFS 讀 web-server0 的日誌，sensor-server 用 SNMP 和 ping 看所有主機</div><div class="lc-gt" style="--c:#e07b1a">儲存與備份</div><div class="lc-grid"><a href="/文章/linux/linux-server/2026-12-31-xigmanas-儲存與-raid" data-no-popover="true" class="lc-card" style="--c:#e07b1a"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#e07b1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/></svg></span><span class="lc-tx"><span class="lc-n">storage-server</span><span class="lc-d">XigmaNAS・RAID</span></span><span class="lc-r"><span class="lc-no"><b>8</b></span><span class="lc-ip">.51</span></span></a><a href="/文章/linux/linux-server/2026-12-31-webmin-與-clonezilla-備份" data-no-popover="true" class="lc-card" style="--c:#e07b1a"><span class="lc-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#e07b1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></span><span class="lc-tx"><span class="lc-n">管理與備份</span><span class="lc-d">Webmin・Clonezilla</span></span><span class="lc-r"><span class="lc-no"><b>10</b></span></span></a></div></div></div></div><!--/ls-arch-->
<p style="font-size:.85em;color:var(--gray);text-align:center;margin:.3rem 0 1rem">圓圈數字是第幾篇筆記，點主機可以直接打開。</p>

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
