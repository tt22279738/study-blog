// 便利貼的雲端存取（Firebase REST API，不載入 SDK）。
// 寫入先放進這台瀏覽器的「待送出」清單，送成功才拿掉，斷線或關掉分頁都不會弄丟。
import { firebase } from "./stickynotes.config"

export interface Anchor {
  i: number // 第幾個段落
  s: string // 段落開頭的字，文章改過之後用來找回原本的段落
  f: number // 在段落裡的高度比例（0～1）
  px: number // 超出段落上下緣的距離
  x: number // 橫向位置，以文章寬度為 1
}
export interface Note {
  id: string
  slug: string
  title: string
  text: string
  color: string
  at: Anchor
  created: number
}
type Outbox = Record<string, Note | null> // null 代表刪除

const SESSION = "study-blog-sticky-session"
const OUTBOX = "study-blog-sticky-outbox"
const OLD_LOCAL = "study-blog-sticky-notes" // 改存雲端之前的便利貼
const DOC = `https://firestore.googleapis.com/v1/projects/${firebase.projectId}/databases/(default)/documents/blog/sticky-notes`

let cloud: Note[] = []
let idToken = ""
let idTokenUntil = 0
let sendTimer = 0
let sending = false
let sends = 0
let readAt = 0
let report: (message: string) => void = () => {}
let updated: () => void = () => {}

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback
  } catch {
    return fallback
  }
}
const valid = (n: Note | null): n is Note =>
  !!n && typeof n.id === "string" && typeof n.text === "string" && !!n.slug && !!n.at

// ---------- 登入 ----------
export const isOwner = () => !!read<string>(SESSION, "")

export async function signIn(email: string, password: string): Promise<string> {
  let res: Response
  try {
    res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebase.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    )
  } catch {
    return "連不上登入服務，請檢查網路"
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const code: string = data?.error?.message ?? ""
    if (code.startsWith("TOO_MANY_ATTEMPTS")) return "試太多次了，請過一陣子再試"
    if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(code))
      return "帳號或密碼不對"
    if (code.startsWith("INVALID_EMAIL")) return "Email 格式不對"
    return "登入失敗，請稍後再試"
  }
  // 同一個 Firebase 專案裡還有字卡的其他使用者：試寫一次（不改任何內容），確認這個帳號有權限
  const probe = await fetch(`${DOC}?key=${firebase.apiKey}&updateMask.fieldPaths=probe`, {
    method: "PATCH",
    headers: { Authorization: "Bearer " + data.idToken, "Content-Type": "application/json" },
    body: "{}",
  }).catch(() => null)
  if (probe?.status === 403) return "這個帳號不能編輯便利貼"
  if (!probe?.ok) return "連不上資料庫，請稍後再試"
  try {
    localStorage.setItem(SESSION, JSON.stringify(data.refreshToken))
  } catch {
    return "這個瀏覽器不讓網站存資料，無法登入"
  }
  idToken = data.idToken
  idTokenUntil = Date.now() + (Number(data.expiresIn) - 60) * 1000
  void send()
  return ""
}
export function signOut() {
  localStorage.removeItem(SESSION)
  idToken = ""
}
async function token(): Promise<string> {
  if (idToken && Date.now() < idTokenUntil) return idToken
  const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${firebase.apiKey}`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: read<string>(SESSION, ""),
    }),
  })
  if (res.status === 400) {
    signOut()
    updated()
    throw new Error("登入已失效，請重新登入；剛剛的修改會在登入後補存")
  }
  if (!res.ok) throw new Error("")
  const data = await res.json()
  localStorage.setItem(SESSION, JSON.stringify(data.refresh_token))
  idToken = data.id_token
  idTokenUntil = Date.now() + (Number(data.expires_in) - 60) * 1000
  return idToken
}

// ---------- 讀 ----------
export function load(): Note[] {
  if (!isOwner()) return cloud
  const waiting = read<Outbox>(OUTBOX, {})
  return [...cloud.filter((n) => !(n.id in waiting)), ...Object.values(waiting).filter(valid)]
}
export async function refresh(maxAge = 0): Promise<boolean> {
  if (Date.now() - readAt < maxAge) return true
  const before = sends
  try {
    const res = await fetch(`${DOC}?key=${firebase.apiKey}`, { cache: "no-store" })
    if (!res.ok && res.status !== 404) return false
    const fields = res.ok ? (await res.json()).fields?.notes?.mapValue?.fields : {}
    // 讀的途中剛好有寫入完成，這份可能是舊的，重讀一次
    if (before !== sends) return refresh()
    cloud = Object.values((fields ?? {}) as Record<string, { stringValue?: string }>)
      .map((v) => {
        try {
          return JSON.parse(v.stringValue ?? "null") as Note | null
        } catch {
          return null
        }
      })
      .filter(valid)
    readAt = Date.now()
    return true
  } catch {
    return false
  }
}

// ---------- 寫 ----------
export function change(fn: (list: Note[]) => Note[]): boolean {
  if (!isOwner()) return false
  const before = new Map(load().map((n) => [n.id, JSON.stringify(n)]))
  const after = fn(load())
  const waiting = read<Outbox>(OUTBOX, {})
  after.forEach((n) => {
    if (before.get(n.id) !== JSON.stringify(n)) waiting[n.id] = n
    before.delete(n.id)
  })
  before.forEach((_, id) => (waiting[id] = null))
  try {
    localStorage.setItem(OUTBOX, JSON.stringify(waiting))
  } catch {
    report("這個瀏覽器不讓網站存資料，便利貼沒有存起來")
    return false
  }
  clearTimeout(sendTimer)
  sendTimer = window.setTimeout(send, 800)
  return true
}
async function send(keepalive = false): Promise<void> {
  clearTimeout(sendTimer)
  const waiting = read<Outbox>(OUTBOX, {})
  const ids = Object.keys(waiting)
  if (sending || !ids.length || !isOwner()) return
  sending = true
  let ok = false
  try {
    const fields: Record<string, { stringValue: string }> = {}
    const query = new URLSearchParams({ key: firebase.apiKey })
    ids.forEach((id) => {
      // 只更新有動到的那幾張，兩台電腦同時用也不會互相蓋掉
      query.append("updateMask.fieldPaths", "notes.`" + id + "`")
      if (waiting[id]) fields[id] = { stringValue: JSON.stringify(waiting[id]) }
    })
    const res = await fetch(`${DOC}?${query}`, {
      method: "PATCH",
      keepalive,
      headers: { Authorization: "Bearer " + (await token()), "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { notes: { mapValue: { fields } } } }),
    })
    if (res.status === 401) idToken = ""
    if (res.status === 403) throw new Error("雲端拒絕寫入，請檢查 Firebase 的規則")
    if (!res.ok) throw new Error("")
    ok = true
    sends++
    cloud = [...cloud.filter((n) => !(n.id in waiting)), ...Object.values(waiting).filter(valid)]
    // 送出途中又改過的留到下一輪
    const now = read<Outbox>(OUTBOX, {})
    ids.forEach((id) => {
      if (JSON.stringify(now[id]) === JSON.stringify(waiting[id])) delete now[id]
    })
    localStorage.setItem(OUTBOX, JSON.stringify(now))
  } catch (e) {
    report(
      (e instanceof Error && !(e instanceof TypeError) && e.message) ||
        "還沒存到雲端，稍後會自動再試",
    )
  } finally {
    sending = false
  }
  if (Object.keys(read<Outbox>(OUTBOX, {})).length)
    sendTimer = window.setTimeout(send, ok ? 300 : 30000)
}

// ---------- 以前只存在這台瀏覽器的便利貼 ----------
export const oldNotes = () => read<Note[]>(OLD_LOCAL, []).filter(valid)
export function moveOldNotes() {
  const old = oldNotes()
  if (change((list) => [...list.filter((n) => !old.some((o) => o.id === n.id)), ...old]))
    localStorage.removeItem(OLD_LOCAL)
}

export function start(onReport: typeof report, onUpdate: typeof updated) {
  report = onReport
  updated = onUpdate
  window.addEventListener("online", () => void send())
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "hidden") void send(true)
    else if (await refresh(30000)) updated()
  })
  // 另一個分頁登入、登出或改了便利貼
  window.addEventListener("storage", async (e) => {
    if (e.key === SESSION) idToken = ""
    if ((e.key === SESSION || e.key === OUTBOX) && (await refresh())) updated()
  })
  void send()
}
