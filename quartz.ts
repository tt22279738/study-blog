import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import * as ExternalPlugin from "./.quartz/plugins"
import HamburgerMenu from "./quartz/components/HamburgerMenu"
import StickyNotes from "./quartz/components/StickyNotes"
import Quiz from "./quartz/components/Quiz"

// 首頁「最近的文章」只列出 文章/ 資料夾裡的文章（不含概念頁）
ExternalPlugin.RecentNotes({
  title: "最新文章",
  filter: (f) => (f.slug?.startsWith("文章/") ?? false) && !f.slug?.endsWith("/index"),
})

const config = await loadQuartzConfig()
export default config
// 傳入空的 overrides，取得實際用來渲染頁面的 layout 物件
export const layout = await loadQuartzLayout({})

// 不顯示內容、只載入 CSS 與腳本的元件，加到每種頁面的 footer：左側漢堡選單、文章便利貼、題目練習
const scriptOnly = [HamburgerMenu, StickyNotes, Quiz]
if (!Array.isArray(layout.defaults.footer)) layout.defaults.footer = []
for (const l of [layout.defaults, ...Object.values(layout.byPageType)]) {
  if (!Array.isArray(l.footer)) continue
  for (const c of scriptOnly) if (!l.footer.includes(c)) l.footer.push(c)
}
