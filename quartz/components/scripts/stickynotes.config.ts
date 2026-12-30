// Firebase 網頁設定。這兩個值本來就會公開在網頁裡，不是密碼；
// 誰能寫入由 Firestore 規則（firestore.rules）決定。
export const firebase = {
  apiKey: "AIzaSyD5ZfzCnm-cgeCtcmiDMnmM9lYYBbss_NY",
  projectId: "word-d92eb",
}
// 登入帳號固定用這個假信箱，所以畫面上只需要輸入密碼
export const ownerEmail = "owner@example.com"
