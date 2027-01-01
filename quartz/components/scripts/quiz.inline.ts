// 題目寫法：### 標題 → 英文題目 → 「- A. 選項」清單 → > [!translation]- 翻譯 → > [!answer]- 答案：B（複選寫 A、C）和解析
// 翻譯和答案各自隱藏；選了選項或按「看答案」之後，才顯示答案和解析
type Saved = Record<string, string>

function setupQuiz() {
  const article = document.querySelector("article")
  if (!article || article.querySelector(".quiz-bar")) return
  const key = "quiz:" + decodeURI(location.pathname)
  let saved: Saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {}
  } catch {}
  const store = () => {
    try {
      localStorage.setItem(key, JSON.stringify(saved))
    } catch {}
  }

  const questions: { render: () => void; id: string; answer: string; parts: Element[] }[] = []
  // Quartz 會把每一段包在 <div class="el-*"> 裡，一個 div 就是一段
  const root = article.querySelector(".markdown-rendered") ?? article
  const groups: Element[][] = []
  for (const block of root.children) {
    if (
      block.matches("h1,h2,h3,h4,h5,h6") ||
      block.querySelector(":scope > :is(h1,h2,h3,h4,h5,h6)")
    )
      groups.push([block])
    else groups.at(-1)?.push(block)
  }
  const find = (blocks: Element[], sel: string) =>
    blocks.flatMap((b) => (b.matches(sel) ? [b] : [...b.querySelectorAll(`:scope > ${sel}`)]))

  groups.forEach((parts) => {
    const box = find(parts, '.callout[data-callout="answer"]')[0] as HTMLElement | undefined
    if (!box) return
    const trans = find(parts, '.callout[data-callout="translation"]')[0] as HTMLElement | undefined
    const title = box.querySelector(".callout-title")?.textContent ?? ""
    const answer = [...new Set(title.match(/[A-H]/g) ?? [])].sort().join("")
    const letterOf = (li: Element) => /^\s*([A-H])[.．、]/.exec(li.textContent ?? "")?.[1] ?? ""
    const list = find(parts, "ul").find((ul) => [...ul.children].every(letterOf)) as
      HTMLElement | undefined
    if (!answer || !list) return
    const items = [...list.children] as HTMLElement[]
    const letters = items.map(letterOf)
    if ([...answer].some((a) => !letters.includes(a))) return

    // 用題目和選項的文字當編號：改題號、調整順序或補翻譯時，紀錄不會跑掉
    const id = parts
      .slice(1)
      .filter((p) => !p.contains(box) && !(trans && p.contains(trans)))
      .map((p) => p.textContent)
      .join("|")
      .replace(/\s+/g, "")
    let picked = ""
    const need = answer.length

    list.classList.add("quiz-options")
    items.forEach((li, i) => {
      li.tabIndex = 0
      li.setAttribute("role", "button")
      const choose = () => {
        if (saved[id] !== undefined) return
        const l = letters[i]
        if (need === 1) picked = l
        else if (picked.includes(l)) picked = picked.replace(l, "")
        else picked = [...picked, l].sort().join("")
        if (picked.length === need) {
          saved[id] = picked
          store()
        }
        refresh()
      }
      li.addEventListener("click", choose)
      li.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return
        e.preventDefault()
        choose()
      })
    })

    const foot = document.createElement("div")
    foot.className = "quiz-foot"
    const status = document.createElement("span")
    status.setAttribute("role", "status")
    const btn = document.createElement("button")
    btn.type = "button"
    btn.addEventListener("click", () => {
      if (saved[id] === undefined) saved[id] = ""
      else delete saved[id]
      picked = ""
      store()
      refresh()
    })
    const buttons = document.createElement("div")
    let showTrans = false
    const transBtn = document.createElement("button")
    transBtn.type = "button"
    transBtn.addEventListener("click", () => {
      showTrans = !showTrans
      refresh()
    })
    if (trans) buttons.append(transBtn)
    buttons.append(btn)
    foot.append(status, buttons)
    const listBlock = parts.find((p) => p.contains(list))!
    listBlock.after(foot)
    parts.push(foot)

    const render = () => {
      const done = saved[id]
      const isDone = done !== undefined
      items.forEach((li, i) => {
        const l = letters[i]
        const on = (isDone ? done : picked).includes(l)
        li.classList.toggle("picked", !isDone && on)
        li.classList.toggle("right", isDone && answer.includes(l))
        li.classList.toggle("wrong", isDone && on && !answer.includes(l))
        li.setAttribute("aria-pressed", String(on))
        li.setAttribute("aria-disabled", String(isDone))
      })
      box.classList.toggle("quiz-hidden", !isDone)
      // 沿用 Quartz 原本的展開動作
      const open = (c: HTMLElement) => {
        if (c.classList.contains("is-collapsed"))
          c.querySelector<HTMLElement>(".callout-title")?.click()
      }
      if (isDone) open(box)
      if (trans) {
        trans.classList.toggle("quiz-hidden", !showTrans)
        if (showTrans) open(trans)
        transBtn.textContent = showTrans ? "隱藏翻譯" : "看翻譯"
        transBtn.setAttribute("aria-expanded", String(showTrans))
      }
      status.textContent = !isDone
        ? need > 1
          ? `選 ${need} 項，已選 ${picked.length} 項`
          : ""
        : done === answer
          ? "答對了"
          : done === ""
            ? "沒有作答，直接看了答案"
            : `答錯了，你選 ${[...done].join("、")}`
      status.className = !isDone || done === "" ? "" : done === answer ? "right" : "wrong"
      btn.textContent = isDone ? "再做一次" : "看答案"
    }
    questions.push({ render, id, answer, parts })
  })
  if (!questions.length) return

  let onlyWrong = false
  const bar = document.createElement("div")
  bar.className = "quiz-bar"
  const score = document.createElement("strong")
  const filter = document.createElement("button")
  const reset = document.createElement("button")
  filter.type = reset.type = "button"
  reset.textContent = "全部重做"
  let wrongIds = new Set<string>()
  const isWrong = (q: { id: string; answer: string }) =>
    saved[q.id] !== undefined && saved[q.id] !== q.answer
  filter.addEventListener("click", () => {
    onlyWrong = !onlyWrong
    // 進入時固定清單，重做答對的題目才不會馬上消失
    wrongIds = new Set(questions.filter(isWrong).map((q) => q.id))
    refresh()
  })
  reset.addEventListener("click", () => {
    questions.forEach((q) => delete saved[q.id])
    onlyWrong = false
    store()
    refresh()
  })
  bar.append(score, filter, reset)
  questions[0].parts[0].before(bar)

  function refresh() {
    questions.forEach((q) => {
      q.render()
      q.parts.forEach((p) => p.classList.toggle("quiz-filtered", onlyWrong && !wrongIds.has(q.id)))
    })
    const done = questions.filter((q) => saved[q.id] !== undefined).length
    const wrong = questions.filter(isWrong).length
    score.textContent = `已做 ${done}／${questions.length} 題，答對 ${done - wrong} 題`
    filter.textContent = onlyWrong ? "看全部題目" : `只看沒答對的（${wrong}）`
    filter.disabled = !onlyWrong && !wrong
    reset.disabled = !done
  }
  refresh()
}

document.addEventListener("nav", setupQuiz)
