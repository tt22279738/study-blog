import { QuartzComponent } from "./types"
// @ts-ignore 由 esbuild 的 inline-script-loader 轉成字串
import script from "./scripts/quiz.inline"
import style from "./styles/quiz.scss"

// 題目練習：把文章裡「選項清單 + [!answer] 答案」變成可以點選作答；沒有 JavaScript 時仍可展開看答案
const Quiz: QuartzComponent = () => null
Quiz.css = style
Quiz.afterDOMLoaded = script

export default Quiz
