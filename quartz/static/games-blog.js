// 小遊戲放在部落格時的共用設定：跟著部落格深淺色；嵌在文章裡時，電腦直接玩、手機先顯示封面；整頁玩時有回部落格的連結
{
  const root = document.documentElement, article = document.currentScript.dataset.article;
  let host = null;
  try { if (window.frameElement) host = parent.document.documentElement; } catch (e) {}
  const theme = () => { let t = host && host.getAttribute('saved-theme'); if (!t) try { t = localStorage.getItem('theme'); } catch (e) {} if (t === 'dark' || t === 'light') root.dataset.theme = t; };
  theme();
  const css = document.createElement('style');
  css.textContent = '#blog-back{color:inherit;font-weight:700;font-size:15px;text-decoration:none;white-space:nowrap;display:inline-flex;align-items:center;min-height:44px;margin-right:10px}'
    + (host ? 'html,body{height:auto!important;min-height:0!important}@media(min-width:820px){#app{height:auto!important;min-height:0!important}.stage .log{max-height:420px!important}}' : '')
    + '#blog-cover{display:block;text-align:center;text-decoration:none;padding-bottom:16px}#blog-cover svg{display:block;width:100%;height:auto}#blog-cover span{display:block;margin:14px 16px 0;padding:14px;border-radius:14px;background:#ff7a59;color:#1c2333;font:900 18px/1.4 "Noto Sans TC",sans-serif}';
  addEventListener('DOMContentLoaded', () => {
    document.head.append(css);
    if (!host) {
      const a = document.createElement('a'); a.id = 'blog-back'; a.href = article; a.textContent = '‹ 部落格';
      document.querySelector('.top').prepend(a);
      return;
    }
    const wide = matchMedia('(min-width:820px)'), app = document.getElementById('app');
    let cover = null;
    const fit = () => {
      if (!wide.matches && !cover) {
        cover = document.createElement('a'); cover.id = 'blog-cover'; cover.href = location.href; cover.target = '_top';
        const pic = document.getElementById('sv').cloneNode(true); pic.removeAttribute('id'); pic.setAttribute('aria-hidden', 'true');
        const go = document.createElement('span'); go.textContent = '開始玩';
        cover.append(pic, go); document.body.append(cover);
      }
      app.style.display = wide.matches ? '' : 'none';
      if (cover) cover.style.display = wide.matches ? 'none' : '';
      frameElement.style.height = Math.ceil((wide.matches ? app : cover).getBoundingClientRect().height) + 'px';
    };
    const watch = new ResizeObserver(fit); watch.observe(document.body); watch.observe(app);
    wide.addEventListener('change', fit); fit();
  });
}
