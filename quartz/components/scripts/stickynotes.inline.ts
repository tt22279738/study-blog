// 文章便利貼。每張便利貼記住「貼在哪個段落、段落裡的哪個高度、橫向比例」，
// 所以視窗變寬變窄、圖片晚載入時，還是會跟著原本的段落走。
// 內容存在雲端（stickynotes.store.ts）：訪客只能看，登入後才能貼、改、移動、刪除。
import {
  Anchor,
  Note,
  change,
  isOwner,
  load,
  moveOldNotes,
  oldNotes,
  refresh,
  signIn,
  signOut,
  start,
} from "./stickynotes.store"

type Point = { x: number; y: number }

const PENDING = "study-blog-sticky-open"
const COLORS: [string, string][] = [
  ["yellow", "黃色"],
  ["pink", "粉紅色"],
  ["blue", "藍色"],
  ["green", "綠色"],
]
const SIZE = 26
const BLOCKS = "h1, h2, h3, h4, h5, h6, p, li, pre, table, blockquote"
const ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v10l-6 6H4z"/><path d="M20 14h-6v6"/></svg>'

let slug = ""
let center: HTMLElement | null = null
let article: HTMLElement | null = null
let layer: HTMLElement | null = null
let bar: HTMLElement | null = null
let panel: HTMLElement | null = null
let openId: string | null = null
let showAll = false
let failed = false
let closeMenu: (() => void) | null = null
let stopPlacing: (() => void) | null = null
let toastTimer = 0

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text) e.textContent = text
  return e
}
function button(cls: string, text: string, onClick: (e: MouseEvent) => void, label = "") {
  const b = el("button", cls, text)
  b.type = "button"
  if (label) {
    b.setAttribute("aria-label", label)
    b.title = label
  }
  b.addEventListener("click", onClick)
  return b
}

const patch = (id: string, p: Partial<Note>) =>
  change((list) => list.map((n) => (n.id === id ? { ...n, ...p } : n)))
const here = () => load().filter((n) => n.slug === slug)

// ---------- 位置 ----------
const snippet = (b: Element) =>
  b.tagName + ":" + (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60)

function blocks(): HTMLElement[] {
  if (!center || !article) return []
  const title = center.querySelector<HTMLElement>("h1.article-title")
  const list = [...article.querySelectorAll<HTMLElement>(BLOCKS)].filter(
    (b) => !b.closest(".mermaid, .mermaid-diagram"),
  )
  return title ? [title, ...list] : list
}
function findBlock(at: Anchor, list: HTMLElement[]): HTMLElement | undefined {
  if (list[at.i] && snippet(list[at.i]) === at.s) return list[at.i]
  const same = list.filter((b) => snippet(b) === at.s)
  const dist = (b: HTMLElement) => Math.abs(list.indexOf(b) - at.i)
  return same.sort((a, b) => dist(a) - dist(b))[0] ?? list[Math.min(at.i, list.length - 1)]
}
function anchorAt(p: Point): Anchor {
  const list = blocks()
  let best = 0
  let bestDist = Infinity
  let bestH = Infinity
  list.forEach((b, i) => {
    const r = b.getBoundingClientRect()
    if (!r.height) return
    const d = Math.max(r.top - p.y, p.y - r.bottom, 0)
    if (d < bestDist || (d === bestDist && r.height < bestH)) {
      best = i
      bestDist = d
      bestH = r.height
    }
  })
  const r = list[best].getBoundingClientRect()
  const f = Math.min(Math.max((p.y - r.top) / r.height, 0), 1)
  const a = article!.getBoundingClientRect()
  return {
    i: best,
    s: snippet(list[best]),
    f,
    px: p.y - (r.top + f * r.height),
    x: (p.x - a.left) / a.width,
  }
}
function layout() {
  if (!layer || !center || !article) return
  const c = center.getBoundingClientRect()
  const a = article.getBoundingClientRect()
  const list = blocks()
  const notes = new Map(here().map((n) => [n.id, n]))
  layer.querySelectorAll<HTMLElement>(".sn-note").forEach((e) => {
    const n = notes.get(e.dataset.id!)
    if (!n) return
    let b: HTMLElement | null | undefined = findBlock(n.at, list)
    // 段落被收合時，改貼在看得到的上一層
    while (b && b !== center && !b.getBoundingClientRect().height) b = b.parentElement
    if (!b) return
    const r = b.getBoundingClientRect()
    const top = r.top + n.at.f * r.height + n.at.px - c.top
    const left = a.left + n.at.x * a.width - c.left
    const maxLeft = Math.min(c.width, document.documentElement.clientWidth - c.left) - SIZE - 4
    const x = Math.max(4, Math.min(left, maxLeft))
    e.style.left = x + "px"
    e.style.top = Math.max(0, Math.min(top, c.height - SIZE)) + "px"
    // 展開的卡片靠近右邊時往左推，不要超出畫面
    const card = Math.min(200, document.documentElement.clientWidth - 24)
    e.style.setProperty("--sn-shift", Math.min(0, maxLeft + SIZE - card - x) + "px")
    e.classList.toggle("sn-flip", x > maxLeft - 185)
  })
}

// ---------- 便利貼 ----------
const firstLine = (n: Note) => n.text.trim().split("\n")[0] || "（還沒寫字）"

function noteElement(n: Note) {
  const e = el("div", "sn-note")
  e.dataset.id = n.id
  e.dataset.color = n.color

  const tab = button("sn-tab", "", () => openNote(n.id))
  tab.innerHTML = "<i></i><i></i><i></i>"
  const peek = el("div", "sn-peek")
  peek.setAttribute("aria-hidden", "true")
  const describe = (text: string) => {
    const line = firstLine({ ...n, text })
    tab.setAttribute("aria-label", "便利貼：" + line)
    peek.textContent = line
  }
  describe(n.text)

  const card = el("div", "sn-card")
  card.setAttribute("role", "group")
  card.setAttribute("aria-label", "便利貼內容")
  const head = el("div", "sn-head")
  const owner = isOwner()
  for (const [color, label] of owner ? COLORS : []) {
    const dot = button(
      "sn-dot",
      "",
      () => {
        patch(n.id, { color })
        e.dataset.color = color
        renderBar()
      },
      label,
    )
    dot.dataset.color = color
    head.append(dot)
  }
  const more = button(
    "sn-more",
    "⋯",
    (ev) => {
      ev.stopPropagation()
      const r = more.getBoundingClientRect()
      openMenu(n.id, { x: r.left, y: r.bottom + 4 }, more)
    },
    "移動或刪除",
  )
  if (owner) head.append(more)
  head.append(button("sn-close", "×", () => closeNote(true), "收合"))
  const area = el("textarea")
  area.value = n.text
  area.readOnly = !owner
  area.placeholder = "寫下要複習的重點…"
  area.setAttribute("aria-label", "便利貼文字")
  area.addEventListener("input", () => {
    patch(n.id, { text: area.value })
    describe(area.value)
    grow(area)
    renderBar()
  })
  card.append(head, area)

  e.append(tab, peek, card)
  e.addEventListener("contextmenu", (ev) => {
    // 在文字框裡保留瀏覽器原本的選單（複製、貼上）
    if (ev.target === area || !isOwner()) return
    ev.preventDefault()
    openMenu(n.id, { x: ev.clientX, y: ev.clientY }, tab)
  })
  return e
}
function grow(area: HTMLTextAreaElement) {
  area.style.height = "auto"
  area.style.height = area.scrollHeight + "px"
}
const noteEl = (id: string) => layer?.querySelector<HTMLElement>(`.sn-note[data-id="${id}"]`)

function openNote(id: string, focus = false) {
  if (openId !== id) closeNote()
  const e = noteEl(id)
  if (!e) return
  openId = id
  e.classList.add("sn-open")
  const area = e.querySelector("textarea")!
  grow(area)
  if (focus) area.focus({ preventScroll: true })
  else e.querySelector<HTMLElement>(".sn-close")!.focus({ preventScroll: true })
}
function closeNote(refocus = false) {
  if (!openId) return
  const id = openId
  openId = null
  const e = noteEl(id)
  e?.classList.remove("sn-open")
  // 沒寫字的便利貼不留下來
  if (
    isOwner() &&
    !load()
      .find((n) => n.id === id)
      ?.text.trim()
  ) {
    change((list) => list.filter((n) => n.id !== id))
    e?.remove()
    renderBar()
  } else if (refocus) e?.querySelector<HTMLElement>(".sn-tab")?.focus({ preventScroll: true })
}
function removeNote(id: string) {
  const gone = load().find((n) => n.id === id)
  if (!gone || !change((list) => list.filter((n) => n.id !== id))) return
  if (openId === id) openId = null
  render()
  toast("已刪除便利貼", () => {
    change((list) => [...list, gone])
    render()
  })
}

// ---------- 右鍵選單 ----------
function openMenu(id: string, p: Point, from: HTMLElement) {
  closeMenu?.()
  const menu = el("div", "sn-menu")
  menu.setAttribute("role", "menu")
  const item = (text: string, cls: string, run: (e: MouseEvent) => void) => {
    const b = button(cls, text, (e) => {
      closeMenu?.()
      run(e)
    })
    b.setAttribute("role", "menuitem")
    menu.append(b)
  }
  item("移動", "", (e) => moveNote(id, e.detail ? { x: e.clientX, y: e.clientY } : p))
  item("刪除", "sn-danger", () => removeNote(id))
  document.body.append(menu)
  menu.style.left = Math.min(p.x, innerWidth - menu.offsetWidth - 8) + "px"
  menu.style.top = Math.min(p.y, innerHeight - menu.offsetHeight - 8) + "px"
  const outside = (e: Event) => {
    if (!menu.contains(e.target as Node)) closeMenu?.()
  }
  const scrolled = () => closeMenu?.()
  menu.addEventListener("keydown", (e) => {
    const items = [...menu.querySelectorAll("button")]
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      items[(at + 1) % items.length].focus()
    } else if (e.key === "Tab") closeMenu?.()
  })
  document.addEventListener("pointerdown", outside, true)
  window.addEventListener("scroll", scrolled, { passive: true })
  closeMenu = () => {
    closeMenu = null
    const hadFocus = menu.contains(document.activeElement)
    menu.remove()
    document.removeEventListener("pointerdown", outside, true)
    window.removeEventListener("scroll", scrolled)
    if (hadFocus && from.isConnected) from.focus({ preventScroll: true })
  }
  menu.querySelector("button")!.focus({ preventScroll: true })
}

// ---------- 貼上、移動：便利貼跟著游標，點一下放下 ----------
function pickSpot(color: string, start: Point | null, done: (p: Point | null) => void) {
  stopPlacing?.()
  const cover = el("div", "sn-cover")
  const ghost = el("div", "sn-ghost")
  ghost.dataset.color = color
  ghost.innerHTML = "<i></i><i></i><i></i>"
  const hint = el("div", "sn-hint", "點一下要貼的位置，按 Esc 取消")
  cover.append(ghost, hint)
  document.body.append(cover)
  const follow = (p: Point) => {
    ghost.style.translate = `${p.x - SIZE / 2}px ${p.y - SIZE / 2}px`
    ghost.style.opacity = "1"
  }
  if (start) follow(start)
  const finish = (p: Point | null) => {
    stopPlacing = null
    cover.remove()
    done(p && { x: p.x - SIZE / 2, y: p.y - SIZE / 2 })
  }
  cover.addEventListener("pointermove", (e) => follow({ x: e.clientX, y: e.clientY }))
  cover.addEventListener("click", (e) => {
    e.stopPropagation()
    finish({ x: e.clientX, y: e.clientY })
  })
  cover.addEventListener("contextmenu", (e) => {
    e.preventDefault()
    finish(null)
  })
  stopPlacing = () => finish(null)
}
function addNote(start: Point | null) {
  if (!isOwner()) return
  closeNote()
  togglePanel(false)
  pickSpot("yellow", start, (p) => {
    if (!p) return
    const n: Note = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      slug,
      title: center?.querySelector("h1.article-title")?.textContent?.trim() || slug,
      text: "",
      color: "yellow",
      at: anchorAt(p),
      created: Date.now(),
    }
    if (!change((list) => [...list, n])) return
    render()
    openNote(n.id, true)
  })
}
function moveNote(id: string, start: Point) {
  closeNote()
  const n = load().find((x) => x.id === id)
  if (!n) return
  noteEl(id)?.classList.add("sn-moving")
  pickSpot(n.color, start, (p) => {
    noteEl(id)?.classList.remove("sn-moving")
    if (p) {
      patch(id, { at: anchorAt(p) })
      layout()
      renderBar()
    }
    noteEl(id)?.querySelector<HTMLElement>(".sn-tab")?.focus({ preventScroll: true })
  })
}

// ---------- 標題旁的總覽 ----------
function nearestHeading(n: Note, list: HTMLElement[]) {
  const b = findBlock(n.at, list)
  for (let i = b ? list.indexOf(b) : -1; i > 0; i--)
    if (/^H[2-6]$/.test(list[i].tagName)) return list[i].textContent?.trim() ?? ""
  return "文章開頭"
}
function goTo(id: string) {
  const e = noteEl(id)
  if (!e) return
  togglePanel(false)
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
  window.scrollTo({
    top: e.getBoundingClientRect().top + scrollY - innerHeight * 0.3,
    behavior: calm ? "instant" : "smooth",
  })
  openNote(id)
}
function row(n: Note, sub: string, tag: "button" | "a") {
  const r = el(tag, "sn-row")
  r.dataset.color = n.color
  const text = el("span", "sn-row-text", n.text.trim() || "（還沒寫字）")
  r.append(el("i", "sn-chip"), text)
  if (sub) r.append(el("span", "sn-row-sub", sub))
  return r
}
function renderBar() {
  if (!bar || !panel) return
  const all = load()
  const mine = all.filter((n) => n.slug === slug)
  bar.querySelector(".sn-count")!.textContent = String(mine.length)
  bar.classList.toggle("sn-readonly", !isOwner())
  if (panel.hidden) return

  const body = el("div", "sn-list")
  if (!showAll) {
    const top = (n: Note) => parseFloat(noteEl(n.id)?.style.top || "0")
    const list = blocks()
    mine
      .sort((a, b) => top(a) - top(b))
      .forEach((n) => {
        const r = row(n, nearestHeading(n, list), "button") as HTMLButtonElement
        r.type = "button"
        r.addEventListener("click", () => goTo(n.id))
        body.append(r)
      })
    if (!mine.length) body.append(el("p", "sn-empty", emptyText()))
  } else {
    const pages = new Map<string, Note[]>()
    all.forEach((n) => pages.set(n.slug, [...(pages.get(n.slug) ?? []), n]))
    pages.forEach((notes, s) => {
      body.append(el("h4", "sn-page", `${notes[0].title}（${notes.length}）`))
      notes.forEach((n) => {
        const a = row(n, "", "a") as HTMLAnchorElement
        a.href = (document.body.dataset.basepath ?? "") + "/" + s
        a.addEventListener("click", (e) => {
          if (s === slug) {
            e.preventDefault()
            e.stopPropagation()
            goTo(n.id)
          } else sessionStorage.setItem(PENDING, n.id)
        })
        body.append(a)
      })
    })
    if (!all.length) body.append(el("p", "sn-empty", "還沒有任何便利貼。"))
  }
  const tabs = el("div", "sn-tabs")
  const tab = (text: string, value: boolean) => {
    const b = button("", text, () => {
      showAll = value
      renderBar()
      panel?.querySelector<HTMLElement>('.sn-tabs [aria-pressed="true"]')?.focus()
    })
    b.setAttribute("aria-pressed", String(showAll === value))
    tabs.append(b)
  }
  tab(`這篇 ${mine.length}`, false)
  tab(`所有文章 ${all.length}`, true)
  // 重畫清單時，正在輸入的密碼框要留著
  const form = panel.querySelector(".sn-login")
  panel.replaceChildren(tabs, body, !isOwner() && form ? form : account())
}
const emptyText = () =>
  failed
    ? "便利貼讀取失敗，請重新整理頁面。"
    : isOwner()
      ? "這篇還沒有便利貼。按「＋」，再點文章裡想記的地方。"
      : "這篇還沒有便利貼。"

// 總覽最下面：訪客看到「登入」，本人看到「登出」和舊便利貼搬家
function account(): HTMLElement {
  const foot = el("div", "sn-foot")
  if (!isOwner()) {
    foot.append(
      el("span", "", "唯讀"),
      button("", "本人登入", () => foot.replaceWith(loginForm())),
    )
    return foot
  }
  const old = oldNotes().length
  if (old)
    foot.append(
      el("span", "", `這台瀏覽器有 ${old} 張舊便利貼，搬上雲端後訪客也看得到。`),
      button("", "搬上雲端", () => {
        moveOldNotes()
        render()
      }),
    )
  foot.append(
    el("span", "", "已登入"),
    button("", "登出", () => {
      closeNote()
      signOut()
      render()
    }),
  )
  return foot
}
function loginForm() {
  const form = el("form", "sn-login")
  const email = el("input")
  email.type = "email"
  email.required = true
  email.autocomplete = "username"
  email.placeholder = "Email"
  email.setAttribute("aria-label", "Email")
  const input = el("input")
  input.type = "password"
  input.required = true
  input.autocomplete = "current-password"
  input.placeholder = "密碼"
  input.setAttribute("aria-label", "密碼")
  const submit = el("button", "", "登入")
  submit.type = "submit"
  const error = el("p", "sn-error")
  error.setAttribute("role", "alert")
  form.append(email, input, submit, error)
  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    submit.disabled = true
    error.textContent = ""
    const problem = await signIn(email.value.trim(), input.value)
    submit.disabled = false
    if (problem) {
      error.textContent = problem
      input.select()
      return
    }
    form.remove()
    render()
  })
  requestAnimationFrame(() => email.focus())
  return form
}
function togglePanel(show: boolean) {
  if (!panel || !bar) return
  panel.hidden = !show
  bar.querySelector(".sn-overview")!.setAttribute("aria-expanded", String(show))
  renderBar()
}

// ---------- 提示 ----------
function toast(text: string, undo?: () => void) {
  document.querySelector(".sn-toast")?.remove()
  clearTimeout(toastTimer)
  const t = el("div", "sn-toast", text)
  t.setAttribute("role", "status")
  if (undo)
    t.append(
      button("", "復原", () => {
        t.remove()
        undo()
      }),
    )
  document.body.append(t)
  toastTimer = window.setTimeout(() => t.remove(), 7000)
}

// ---------- 組裝 ----------
function render() {
  if (!layer) return
  layer.replaceChildren(...here().map(noteElement))
  layout()
  renderBar()
}
function teardown() {
  closeMenu?.()
  stopPlacing?.()
  closeNote()
  document.querySelector(".sn-toast")?.remove()
  layer?.remove()
  // 標題放回原位，換頁時 Quartz 才對得上
  const wrap = document.querySelector(".sn-title")
  const h1 = wrap?.querySelector("h1")
  if (wrap && h1) wrap.replaceWith(h1)
  layer = bar = panel = center = article = null
}
function setup() {
  teardown()
  const raw = document.body.dataset.slug ?? ""
  if (!raw.startsWith("文章/") || raw.endsWith("/index")) return
  center = document.querySelector<HTMLElement>(".center")
  article = center?.querySelector<HTMLElement>("article") ?? null
  const h1 = center?.querySelector<HTMLElement>("h1.article-title")
  if (!center || !article || !h1) return
  slug = raw

  const wrap = el("div", "sn-title")
  h1.replaceWith(wrap)
  bar = el("div", "sn-bar")
  const overview = button("sn-overview", "", () => togglePanel(!!panel?.hidden))
  overview.innerHTML = ICON + '<span>便利貼</span><span class="sn-count">0</span>'
  overview.setAttribute("aria-expanded", "false")
  const add = button(
    "sn-add",
    "＋",
    (e) => addNote(e.detail ? { x: e.clientX, y: e.clientY } : null),
    "貼一張便利貼",
  )
  panel = el("div", "sn-panel")
  panel.hidden = true
  bar.append(overview, add, panel)
  wrap.append(h1, bar)

  layer = el("div", "sn-layer")
  center.append(layer)
  render()

  const ro = new ResizeObserver(layout)
  ro.observe(article)
  ro.observe(center)
  window.addCleanup(() => ro.disconnect())

  const mine = layer
  void refresh(60000).then((ok) => {
    if (layer !== mine) return // 讀完之前已經換頁
    failed = !ok
    update()
    const pending = sessionStorage.getItem(PENDING)
    sessionStorage.removeItem(PENDING)
    if (pending) goTo(pending)
  })
}
// 雲端內容有更新就重畫；便利貼開著或正在選位置時先不動，免得打斷
function update() {
  if (openId || stopPlacing || closeMenu) renderBar()
  else render()
}

start(toast, update)
document.addEventListener("nav", setup)
document.addEventListener("prenav", teardown)
// 點便利貼以外的地方就收合
document.addEventListener("pointerdown", (e) => {
  const t = e.target as Element
  if (t.closest?.(".sn-menu, .sn-cover, .sn-toast")) return
  if (openId && !t.closest?.(".sn-note.sn-open")) closeNote()
  if (panel && !panel.hidden && !t.closest?.(".sn-bar")) togglePanel(false)
})
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "Escape" || e.isComposing) return
    if (closeMenu) closeMenu()
    else if (stopPlacing) stopPlacing()
    else if (openId) closeNote(true)
    else if (panel && !panel.hidden) {
      togglePanel(false)
      bar?.querySelector<HTMLElement>(".sn-overview")?.focus()
    } else return
    e.stopPropagation()
  },
  true,
)
