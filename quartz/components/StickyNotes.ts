import { QuartzComponent } from "./types"
// @ts-ignore 由 esbuild 的 inline-script-loader 轉成字串
import script from "./scripts/stickynotes.inline"
import style from "./styles/stickynotes.scss"

// 複習用便利貼：貼在文章上、平常收合、點開才展開；存在 Firebase，只有本人登入後能改，訪客唯讀
const StickyNotes: QuartzComponent = () => null
StickyNotes.css = style
StickyNotes.afterDOMLoaded = script

export default StickyNotes
