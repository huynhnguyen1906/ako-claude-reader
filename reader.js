/* Hako / docln.net — chế độ đọc kiểu Claude (bookmarklet)
   Bấm lần nữa hoặc Esc để thoát. Phím: ← → chuyển chương, [ ] bật/tắt sidebar. */
(() => {
  const ID = 'hcr-reader-host';
  const existing = document.getElementById(ID);
  if (existing) { if (existing.__exit) existing.__exit(); return; }

  /* ---------- tiện ích ---------- */
  const KEY = 'hcr-settings-v1';
  const DEF = { theme: 'auto', fs: 0, lh: 0, w: 0, font: 'site', left: true, right: true, tab: 'notes' };
  const S = Object.assign({}, DEF);
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const DEF_W = 880; // độ rộng mặc định của cột chữ (Claude gốc hẹp hơn)
  if (S.w === 720) S.w = 0; // bản cũ lưu sẵn 720 -> chuyển về mặc định mới
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const startURL = location.href;
  const startTitle = document.title;
  const isChap = p => /\/c\d+-/.test(p);
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const txt = el => (el ? clean(el.textContent) : '');
  const goodHref = a => { const h = (a.getAttribute('href') || '').trim(); return h && h[0] !== '#' && !/^javascript:/i.test(h); };
  const U = (a, base) => { try { const u = new URL(a.getAttribute('href'), base); u.hash = ''; return u; } catch (e) { return null; } };
  const P = (a, base) => { const u = U(a, base); return u ? u.pathname.replace(/\/+$/, '') : ''; };
  const links = (root, sel) => [...root.querySelectorAll(sel || 'a[href]')].filter(goodHref);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function findContent(doc) {
    let el = doc.querySelector('#chapter-content');
    if (el) return el;
    let best = null, n = 0;
    doc.querySelectorAll('div,article,section').forEach(d => {
      let c = 0;
      for (const x of d.children) if (x.tagName === 'P') c++;
      if (c > n) { n = c; best = d; }
    });
    return n >= 3 ? best : null;
  }

  /* ---------- lấy dữ liệu chương từ 1 document (trang hiện tại hoặc trang fetch về) ---------- */
  function extract(doc, base) {
    const content = findContent(doc);
    if (!content) return null;
    const cur = new URL(base).pathname.replace(/\/+$/, '');
    const storyPath = cur.replace(/\/c\d+-[^/]*$/, '');
    const wrap = content.parentElement || doc.body;
    const scope = wrap.querySelector('h4') ? wrap : doc;
    const chap = txt(scope.querySelector('h4')) || clean(doc.title);
    const volH = txt(scope.querySelector('h2'));
    const meta = txt(scope.querySelector('h6'));
    const storyA = links(doc).find(a => P(a, base) === storyPath && txt(a));
    const story = storyA ? txt(storyA) : (clean(doc.title).split(' - ')[0].replace(/^Đọc\s+/i, '') || 'Truyện');

    /* --- làm sạch thân truyện --- */
    const c = content.cloneNode(true);
    c.querySelectorAll('script,style,link,iframe,noscript,ins,form,button,input,select,textarea,template,[hidden],[style*="display:none" i],[style*="display: none" i]').forEach(e => e.remove());

    // Ghi chú (footnote) ở cuối chương
    const notes = [];
    const head = [...c.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(h => /ghi\s*chú/i.test(h.textContent));
    if (head) {
      const box = head.parentElement;
      const items = box && box !== c ? [...box.children] : (() => { const a = []; let n = head.nextElementSibling; while (n) { a.push(n); n = n.nextElementSibling; } return a; })();
      items.forEach(ch => {
        if (ch === head) return;
        const a = ch.matches('a[href*="#"]') ? ch : ch.querySelector('a[href*="#"]');
        let id = '';
        if (a) { id = decodeURIComponent((a.getAttribute('href') || '').split('#')[1] || ''); if (a !== ch) a.remove(); }
        const t = a === ch ? '' : txt(ch);
        if (t) notes.push({ id, t });
        ch.remove();
      });
      if (box && box !== c) box.remove(); else head.remove();
    }

    // Dấu footnote trong chữ
    const cand = [...c.querySelectorAll('[id^="anchor-note"],[class*="note"],[data-note-id],[data-tooltip-content],i[class*="fa"],span[class*="fa-"]')]
      .concat([...c.querySelectorAll('span,a,i,sup')].filter(e => { const t = e.textContent; return t && t.trim() && /^[\uE000-\uF8FF\s]+$/.test(t); }));
    const markers = [];
    cand.forEach(e => { if (e === c || markers.some(m => m.contains(e))) return; for (let i = markers.length - 1; i >= 0; i--) if (e.contains(markers[i])) markers.splice(i, 1); markers.push(e); });
    markers.sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
    let k = 0;
    markers.forEach(m => {
      const ids = [m.id, m.getAttribute('data-note-id'), ...[...m.querySelectorAll('[id]')].map(x => x.id)].filter(Boolean);
      let idx = notes.findIndex(n => n.id && ids.some(i => i === n.id || n.id.endsWith(i) || i.endsWith(n.id.replace(/^anchor-/, ''))));
      if (idx < 0) idx = k;
      k = Math.max(k, idx + 1);
      const sup = doc.createElement('sup');
      sup.setAttribute('data-fn', idx);
      sup.textContent = '[' + (idx + 1) + ']';
      m.replaceWith(sup);
    });

    // Quảng cáo / link rỗng
    c.querySelectorAll('a').forEach(a => {
      const h = a.getAttribute('href') || '';
      const hasImg = a.querySelector('img');
      if (hasImg && !/\.(jpe?g|png|gif|webp|avif|bmp)(\?|#|$)/i.test(h)) a.remove();
      else if (!hasImg && !txt(a)) a.remove();
    });
    // Ảnh lazy-load
    c.querySelectorAll('img').forEach(im => {
      const ds = im.getAttribute('data-src') || im.getAttribute('data-original') || im.getAttribute('data-lazy-src');
      if (ds && (!im.getAttribute('src') || /^data:|placeholder|loading/i.test(im.getAttribute('src')))) im.setAttribute('src', ds);
      ['srcset', 'width', 'height', 'class', 'style'].forEach(x => im.removeAttribute(x));
      im.setAttribute('loading', 'lazy');
    });
    // Bỏ màu/font cứng để hợp giao diện sáng/tối
    c.querySelectorAll('[style]').forEach(e => {
      const st = e.style, keep = ['text-align', 'font-weight', 'font-style', 'text-decoration'];
      const v = keep.map(p => st.getPropertyValue(p) ? p + ':' + st.getPropertyValue(p) : '').filter(Boolean).join(';');
      v ? e.setAttribute('style', v) : e.removeAttribute('style');
    });
    c.querySelectorAll('[color],[bgcolor],[face],[class],[id]').forEach(e => ['color', 'bgcolor', 'face', 'class', 'id'].forEach(x => e.removeAttribute(x)));

    /* --- mục lục hồi hiện tại + toàn bộ chương --- */
    let toc = [], tocTitle = '';
    const curA = links(doc, 'li a[href]').find(a => P(a, base) === cur);
    if (curA) {
      const ul = curA.closest('ul,ol');
      toc = [...ul.children].filter(li => li.tagName === 'LI').map(li => links(li)[0]).filter(Boolean)
        .map(a => ({ t: txt(a), u: U(a, base).href, cur: P(a, base) === cur }));
      tocTitle = txt(ul.previousElementSibling);
    }
    const chapters = links(doc, 'li a[href]').filter(a => isChap(P(a, base)))
      .map(a => { const m = txt(a).match(/^Chương\s*(\d+)/i); return m ? { n: +m[1], u: U(a, base).href } : null; }).filter(Boolean);

    /* --- chương trước / sau: theo cụm nút điều hướng quanh link "về trang truyện" --- */
    let prev = '', next = '';
    const homes = links(doc).filter(a => P(a, base) === storyPath && !a.closest('li,h1,h2,h3,h4,h5,h6'));
    for (const h of homes) {
      const box = h.parentElement;
      links(box).filter(a => a !== h && isChap(P(a, base)) && P(a, base) !== cur).forEach(a => {
        if (h.compareDocumentPosition(a) & 2) prev = prev || U(a, base).href; else next = next || U(a, base).href;
      });
      if (prev || next) break;
    }
    const ci = toc.findIndex(x => x.cur);
    if (!prev && ci > 0) prev = toc[ci - 1].u;
    if (!next && ci >= 0 && ci < toc.length - 1) next = toc[ci + 1].u;

    return { chap, vol: tocTitle || volH, meta, story, storyUrl: new URL(storyPath || '/', base).href, body: c, notes, toc, chapters, prev, next };
  }

  /* ---------- font gốc của trang ---------- */
  const live = findContent(document);
  if (!live) { alert('Không tìm thấy nội dung chương trên trang này.'); return; }
  const lp = live.querySelector('p') || live;
  const cs = getComputedStyle(lp);
  const sfs = parseFloat(cs.fontSize) || 18;
  let slh = parseFloat(cs.lineHeight) / sfs;
  if (!(slh >= 1.3 && slh <= 2.6)) slh = 1.75;
  const SITE = { ff: cs.fontFamily || 'serif', fs: Math.round(sfs), lh: Math.round(slh * 20) / 20 };

  const first = extract(document, location.href);
  if (!first) { alert('Không đọc được nội dung chương.'); return; }

  /* ---------- icon ---------- */
  const I = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    panelL: I('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>'),
    panelR: I('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/>'),
    home: I('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    left: I('<path d="M15 6l-6 6 6 6"/>'),
    right: I('<path d="M9 6l6 6-6 6"/>'),
    up: I('<path d="M12 19V5M6 11l6-6 6 6"/>', 18),
    x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', 16),
    top: I('<path d="M12 19V7M6 13l6-6 6 6M5 4h14"/>', 16),
    theme: I('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>'),
    chev: I('<path d="M7 10l5 5 5-5"/>', 14),
    aMinus: '<b style="font-size:13px">A−</b>',
    aPlus: '<b style="font-size:16px">A+</b>',
    book: I('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>', 16)
  };

  /* ---------- CSS ---------- */
  const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.app{--bg:#FAF9F5;--side:#F3F1EA;--line:#E3E0D6;--text:#1F1E1D;--muted:#75736B;--hover:#EAE7DD;--bubble:#EFECE3;--card:#FFFFFF;--accent:#C96442;--accentfg:#fff;--shadow:0 4px 24px rgba(40,30,20,.08);
  --lw:264px;--rw:340px;position:fixed;inset:0;display:grid;grid-template-columns:var(--lw) minmax(0,1fr) var(--rw);background:var(--bg);color:var(--text);
  font:14px/1.5 "Segoe UI",-apple-system,BlinkMacSystemFont,Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif;transition:grid-template-columns .22s ease;overflow:hidden;-webkit-font-smoothing:antialiased}
.app[data-theme=dark]{--bg:#262624;--side:#1F1E1D;--line:#3A3936;--text:#ECEAE2;--muted:#A3A097;--hover:#302F2C;--bubble:#141413;--card:#30302E;--accent:#D97757;--shadow:0 4px 24px rgba(0,0,0,.35)}
.app:not(.L){--lw:0px}.app:not(.R){--rw:0px}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
a{color:inherit}
.ib{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:8px;color:var(--muted)}
.ib:hover{background:var(--hover);color:var(--text)}
.side{background:var(--side);border-color:var(--line);overflow:hidden;display:flex;flex-direction:column;min-width:0}
.left{border-right:1px solid var(--line)}.right{border-left:1px solid var(--line)}
.app:not(.L) .left,.app:not(.R) .right{border:0}
.sh{display:flex;align-items:center;justify-content:space-between;padding:12px 10px 8px 16px;min-width:264px}
.brand{font:600 17px/1 Georgia,"Noto Serif","Times New Roman",serif;letter-spacing:-.01em}
.nl{padding:4px 8px;display:flex;flex-direction:column;gap:2px;min-width:264px}
.ni{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;text-decoration:none;text-align:left;width:100%}
.ni:hover{background:var(--hover)}
.ni .ic{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center}
.ni.primary .ic{background:var(--accent);color:var(--accentfg)}
.ni[disabled]{opacity:.4;pointer-events:none}
.sec{font-size:12px;color:var(--muted);padding:16px 18px 6px;min-width:264px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.toc{flex:1;overflow:auto;padding:0 8px 8px;min-width:264px}
.toc a{display:block;padding:6px 10px;border-radius:8px;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text);opacity:.88}
.toc a:hover{background:var(--hover);opacity:1}
.toc a.cur{background:var(--hover);opacity:1;font-weight:500}
.me{display:flex;align-items:center;gap:10px;padding:12px 14px;border-top:1px solid var(--line);min-width:264px}
.av{width:32px;height:32px;border-radius:50%;background:var(--text);color:var(--bg);display:flex;align-items:center;justify-content:center;font-weight:600;flex:none}
.mn{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ms{font-size:12px;color:var(--muted)}
.me>div:last-child{min-width:0}
.center{position:relative;display:flex;flex-direction:column;min-width:0;min-height:0}
.top{height:52px;display:flex;align-items:center;gap:4px;padding:0 10px;flex:none}
.app.L .top .showL{display:none}
.ttl{display:flex;align-items:center;gap:4px;padding:6px 10px;border-radius:8px;font-weight:500;min-width:0;max-width:60%}
.ttl span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ttl:hover{background:var(--hover)}
.sp{flex:1}
.pct{font-size:12px;color:var(--muted);padding:0 6px;font-variant-numeric:tabular-nums}
.prog{height:2px;background:transparent;flex:none}.prog i{display:block;height:100%;width:0;background:var(--accent);transition:width .1s}
.scroll{flex:1;overflow-y:auto;overflow-x:hidden;scroll-behavior:auto}
.col{max-width:var(--w);margin:0 auto;padding:24px 24px 220px}
.um{display:flex;justify-content:flex-end;margin:8px 0 28px}
.bubble{background:var(--bubble);padding:10px 16px;border-radius:18px;max-width:85%;font-size:15px}
.vol{font-size:12.5px;color:var(--muted);margin-bottom:14px;display:flex;align-items:center;gap:6px}
.body{font-family:var(--ff);font-size:var(--fs);line-height:var(--lh);overflow-wrap:break-word}
.body p{margin:0 0 .9em}
.body img{max-width:100%;height:auto;display:block;margin:1em auto;border-radius:8px}
.body hr{border:0;border-top:1px solid var(--line);margin:2em 0}
.body sup[data-fn]{color:var(--accent);cursor:pointer;font:600 .62em/1 "Segoe UI",-apple-system,BlinkMacSystemFont,Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif;padding:0 2px;vertical-align:super}
.body sup[data-fn]:hover{text-decoration:underline}
.acts{display:flex;gap:2px;margin:10px 0 0 -6px}
.acts button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 8px;border-radius:8px;color:var(--muted);font-size:12.5px}
.acts button:hover{background:var(--hover);color:var(--text)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:28px}
.chip{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);max-width:100%}
.chip span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chip:hover{border-color:var(--muted)}
.chip[disabled]{display:none}
.cw{position:absolute;left:0;right:0;bottom:0;padding:0 16px 10px;background:linear-gradient(to bottom,transparent,var(--bg) 28%);pointer-events:none}
.composer{pointer-events:auto;max-width:var(--w);margin:0 auto;background:var(--card);border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow);padding:12px 12px 8px 16px}
.composer textarea{width:100%;border:0;outline:0;resize:none;background:transparent;color:var(--text);font:inherit;font-size:15px;height:26px;padding:2px 0}
.composer textarea::placeholder{color:var(--muted)}
.crow{display:flex;align-items:center;gap:4px;margin-top:6px}
.cb{height:32px;min-width:32px;padding:0 8px;border-radius:8px;border:1px solid var(--line);display:inline-flex;align-items:center;justify-content:center;gap:4px;color:var(--muted);font-size:12.5px}
.cb:hover{background:var(--hover);color:var(--text)}
.send{width:32px;height:32px;border-radius:8px;background:var(--accent);color:var(--accentfg);display:inline-flex;align-items:center;justify-content:center}
.send:hover{filter:brightness(1.08)}.send[disabled]{opacity:.35;pointer-events:none}
.disc{pointer-events:auto;text-align:center;font-size:11.5px;color:var(--muted);padding-top:8px;max-width:var(--w);margin:0 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rh{display:flex;align-items:center;justify-content:space-between;padding:10px 10px 10px 12px;border-bottom:1px solid var(--line);min-width:340px}
.tabs{display:flex;gap:2px;background:var(--hover);padding:3px;border-radius:10px}
.tabs button{padding:5px 12px;border-radius:8px;color:var(--muted);font-size:13px}
.tabs button.on{background:var(--card);color:var(--text);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.pane{flex:1;overflow:auto;padding:14px 16px;min-width:340px;display:none}
.pane.on{display:block}
.notes ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.notes li{display:flex;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);transition:box-shadow .3s,border-color .3s;line-height:1.55}
.notes li.hl{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 22%,transparent)}
.nn{flex:none;width:22px;height:22px;border-radius:6px;background:var(--hover);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:var(--accent)}
.empty{color:var(--muted);text-align:center;padding:40px 10px}
.row{margin-bottom:18px}.row label{display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px}.row label b{font-weight:500;color:var(--muted)}
.row input[type=range]{width:100%;accent-color:var(--accent)}
.seg{display:flex;gap:2px;background:var(--hover);padding:3px;border-radius:10px}
.seg button{flex:1;padding:6px;border-radius:8px;color:var(--muted);font-size:13px}
.seg button.on{background:var(--card);color:var(--text);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.reset{font-size:13px;color:var(--muted);text-decoration:underline}
.hint{font-size:12px;color:var(--muted);line-height:1.7;margin-top:22px;border-top:1px solid var(--line);padding-top:14px}
kbd{font:11px ui-monospace,monospace;border:1px solid var(--line);border-radius:4px;padding:0 4px;background:var(--card)}
.scrim{display:none}
.toast{position:absolute;left:50%;top:64px;transform:translateX(-50%);background:var(--text);color:var(--bg);padding:6px 12px;border-radius:8px;font-size:13px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:5}
.toast.on{opacity:1}
.think{display:none;gap:5px;padding:8px 0}.think i{width:7px;height:7px;border-radius:50%;background:var(--accent);animation:b 1s infinite ease-in-out}.think i:nth-child(2){animation-delay:.15s}.think i:nth-child(3){animation-delay:.3s}
@keyframes b{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}
.app.busy .think{display:flex}.app.busy .body,.app.busy .acts,.app.busy .chips{opacity:.35}
::selection{background:color-mix(in srgb,var(--accent) 28%,transparent)}
.scroll::-webkit-scrollbar,.toc::-webkit-scrollbar,.pane::-webkit-scrollbar{width:10px}
.scroll::-webkit-scrollbar-thumb,.toc::-webkit-scrollbar-thumb,.pane::-webkit-scrollbar-thumb{background:var(--line);border-radius:10px;border:3px solid transparent;background-clip:content-box}
@media (max-width:900px){
  .app{display:block}
  .center{position:absolute;inset:0}
  .side{position:absolute;top:0;bottom:0;z-index:4;box-shadow:var(--shadow);transition:transform .22s ease}
  .left{left:0;width:280px;transform:translateX(-105%)}.right{right:0;width:min(340px,92vw);transform:translateX(105%)}
  .app.mL .left,.app.mR .right{transform:none}
  .app.mL .scrim,.app.mR .scrim{display:block;position:absolute;inset:0;background:rgba(0,0,0,.3);z-index:3}
  .app .top .showL{display:inline-flex!important}
  .rh,.pane{min-width:0}
  .col{padding:16px 16px 200px}
  .ttl{max-width:none;flex:1}.pct,.top .sp{display:none}
}`;

  /* ---------- dựng giao diện ---------- */
  const host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:block';
  const hide = document.createElement('style');
  hide.textContent = `body>*:not(#${ID}){display:none!important}html,body{overflow:hidden!important}`;
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style>
<div class="app" lang="vi">
  <aside class="side left">
    <div class="sh"><span class="brand">Đọc truyện</span><button class="ib" data-a="L" title="Đóng sidebar  [">${IC.panelL}</button></div>
    <div class="nl">
      <a class="ni primary" data-a="home"><span class="ic">${IC.plus}</span>Trang truyện</a>
      <button class="ni" data-a="prev"><span class="ic">${IC.left}</span>Chương trước</button>
      <button class="ni" data-a="next"><span class="ic">${IC.right}</span>Chương sau</button>
    </div>
    <div class="sec" data-r="toctitle">Gần đây</div>
    <nav class="toc" data-r="toc"></nav>
    <div class="me"><div class="av" data-r="av">S</div><div><div class="mn" data-r="story"></div><div class="ms">${esc(location.hostname)}</div></div></div>
  </aside>
  <main class="center">
    <header class="top">
      <button class="ib showL" data-a="L" title="Mở sidebar  [">${IC.panelL}</button>
      <div class="ttl" title=""><span data-r="ttl"></span>${IC.chev}</div>
      <div class="sp"></div>
      <span class="pct" data-r="pct">0%</span>
      <button class="ib" data-a="theme" title="Đổi sáng / tối">${IC.theme}</button>
      <button class="ib" data-a="R" title="Ghi chú & tùy chỉnh  ]">${IC.panelR}</button>
      <button class="ib" data-a="exit" title="Thoát  (Esc)">${IC.x}</button>
    </header>
    <div class="prog"><i data-r="prog"></i></div>
    <div class="toast" data-r="toast"></div>
    <div class="scroll" data-r="scroll">
      <div class="col">
        <div class="um"><div class="bubble" data-r="bubble"></div></div>
        <div class="vol">${IC.book}<span data-r="vol"></span></div>
        <div class="think"><i></i><i></i><i></i></div>
        <article class="body" data-r="body"></article>
        <div class="acts">
          <button data-a="copy" title="Chép toàn bộ chương">${IC.copy}<span>Sao chép</span></button>
          <button data-a="top" title="Lên đầu chương">${IC.top}<span>Lên đầu</span></button>
        </div>
        <div class="chips">
          <button class="chip" data-a="prev">${IC.left}<span data-r="prevT">Chương trước</span></button>
          <button class="chip" data-a="next"><span data-r="nextT">Chương sau</span>${IC.right}</button>
        </div>
      </div>
    </div>
    <div class="cw">
      <div class="composer">
        <textarea rows="1" data-r="input" placeholder="Gõ số chương để nhảy tới, hoặc Enter để đọc chương sau…"></textarea>
        <div class="crow">
          <button class="cb" data-a="fs-" title="Chữ nhỏ hơn">${IC.aMinus}</button>
          <button class="cb" data-a="fs+" title="Chữ to hơn">${IC.aPlus}</button>
          <div class="sp"></div>
          <button class="cb" data-a="prev" title="Chương trước  ←">${IC.left}</button>
          <button class="send" data-a="next" title="Chương sau  →">${IC.up}</button>
        </div>
      </div>
      <div class="disc" data-r="meta"></div>
    </div>
  </main>
  <aside class="side right">
    <div class="rh">
      <div class="tabs"><button data-tab="notes">Ghi chú <span data-r="ncount"></span></button><button data-tab="set">Tùy chỉnh</button></div>
      <button class="ib" data-a="R" title="Đóng  ]">${IC.x}</button>
    </div>
    <div class="pane notes" data-p="notes" data-r="notes"></div>
    <div class="pane" data-p="set">
      <div class="row"><label>Cỡ chữ <b data-r="vfs"></b></label><input type="range" min="13" max="30" step="1" data-s="fs"></div>
      <div class="row"><label>Giãn dòng <b data-r="vlh"></b></label><input type="range" min="1.3" max="2.5" step="0.05" data-s="lh"></div>
      <div class="row"><label>Độ rộng cột chữ <b data-r="vw"></b></label><input type="range" min="480" max="1100" step="20" data-s="w"></div>
      <div class="row"><label>Font chữ</label><div class="seg" data-g="font"><button data-v="site">Giữ nguyên</button><button data-v="serif">Serif</button><button data-v="sans">Sans</button></div></div>
      <div class="row"><label>Giao diện</label><div class="seg" data-g="theme"><button data-v="auto">Tự động</button><button data-v="light">Sáng</button><button data-v="dark">Tối</button></div></div>
      <button class="reset" data-a="reset">Khôi phục mặc định</button>
      <div class="hint"><kbd>←</kbd> <kbd>→</kbd> chuyển chương · <kbd>[</kbd> <kbd>]</kbd> bật/tắt sidebar · <kbd>Esc</kbd> thoát.<br>Bấm bookmarklet lần nữa cũng để thoát.</div>
    </div>
  </aside>
  <div class="scrim" data-a="scrim"></div>
</div>`;
  const $ = s => root.querySelector(s);
  const R = n => root.querySelector(`[data-r="${n}"]`);
  const app = $('.app');
  const scroller = R('scroll');

  /* ---------- trạng thái & cài đặt ---------- */
  let D = first;
  const narrow = () => innerWidth <= 900;
  const mq = matchMedia('(prefers-color-scheme: dark)');
  function applySettings() {
    const fs = S.fs || SITE.fs, lh = S.lh || SITE.lh;
    const ff = S.font === 'serif' ? 'Georgia,"Noto Serif","Times New Roman",serif' : S.font === 'sans' ? '"Segoe UI",-apple-system,BlinkMacSystemFont,Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif' : SITE.ff;
    app.style.setProperty('--fs', fs + 'px');
    app.style.setProperty('--lh', lh);
    const w = S.w || DEF_W;
    app.style.setProperty('--w', w + 'px');
    app.style.setProperty('--ff', ff);
    app.dataset.theme = S.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : S.theme;
    app.classList.toggle('L', !!S.left);
    app.classList.toggle('R', !!S.right);
    root.querySelector('[data-s="fs"]').value = fs; R('vfs').textContent = fs + 'px';
    root.querySelector('[data-s="lh"]').value = lh; R('vlh').textContent = (+lh).toFixed(2);
    root.querySelector('[data-s="w"]').value = w; R('vw').textContent = w + 'px';
    root.querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b => b.classList.toggle('on', S[g.dataset.g] === b.dataset.v)));
    root.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
    root.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.dataset.p === S.tab));
  }
  const toast = m => { const t = R('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1600); };

  function render(d) {
    D = d;
    R('ttl').textContent = d.chap; $('.ttl').title = d.chap;
    R('bubble').textContent = d.chap;
    R('vol').textContent = d.vol || d.story;
    R('meta').textContent = d.meta || d.story;
    R('story').textContent = d.story;
    R('av').textContent = (d.story.trim()[0] || 'S').toUpperCase();
    R('toctitle').textContent = d.vol || 'Mục lục';
    const body = R('body');
    body.replaceChildren(document.importNode(d.body, true));
    body.querySelectorAll('sup[data-fn]').forEach(s => { const n = d.notes[+s.dataset.fn]; if (n) s.title = n.t; });
    // mục lục
    R('toc').innerHTML = d.toc.length
      ? d.toc.map(x => `<a href="${esc(x.u)}" class="${x.cur ? 'cur' : ''}" title="${esc(x.t)}">${esc(x.t)}</a>`).join('')
      : '<div class="empty" style="padding:20px 10px">Không thấy mục lục trên trang.</div>';
    const cur = R('toc').querySelector('.cur');
    if (cur) R('toc').scrollTop = cur.offsetTop - R('toc').clientHeight / 2;
    // ghi chú
    R('ncount').textContent = d.notes.length ? '(' + d.notes.length + ')' : '';
    R('notes').innerHTML = d.notes.length
      ? '<ol>' + d.notes.map((n, i) => `<li data-n="${i}"><span class="nn">${i + 1}</span><div>${esc(n.t)}</div></li>`).join('') + '</ol>'
      : '<div class="empty">Chương này không có ghi chú.</div>';
    // điều hướng
    root.querySelectorAll('[data-a="prev"]').forEach(b => b.toggleAttribute('disabled', !d.prev));
    root.querySelectorAll('[data-a="next"]').forEach(b => b.toggleAttribute('disabled', !d.next));
    $('[data-a="home"]').href = d.storyUrl;
    const tOf = u => (d.toc.find(x => x.u === u) || {}).t;
    R('prevT').textContent = tOf(d.prev) || 'Chương trước';
    R('nextT').textContent = tOf(d.next) || 'Chương sau';
    document.title = d.chap + ' · ' + d.story;
    scroller.scrollTop = 0;
    onScroll();
  }

  function onScroll() {
    const max = scroller.scrollHeight - scroller.clientHeight;
    const p = max > 0 ? Math.min(100, Math.round(scroller.scrollTop / max * 100)) : 100;
    R('prog').style.width = p + '%';
    R('pct').textContent = p + '%';
  }

  // Nội dung chương do script của trang chèn vào sau khi tải (HTML thô không có),
  // nên tải chương mới trong iframe ẩn, chờ script trang chạy xong rồi mới lấy nội dung.
  function loadFrame(url) {
    return new Promise((resolve, reject) => {
      const f = document.createElement('iframe');
      f.setAttribute('aria-hidden', 'true');
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin'); // không cho trang con điều hướng trang chính
      f.style.cssText = 'position:fixed;left:-12000px;top:0;width:1100px;height:900px;border:0;visibility:hidden;pointer-events:none';
      let done = false, loaded = 0, last = -1, stable = 0;
      const t0 = Date.now();
      const finish = (val, err) => {
        if (done) return; done = true; clearInterval(iv);
        setTimeout(() => f.remove(), 0);
        err ? reject(err) : resolve(val);
      };
      f.addEventListener('load', () => { loaded = loaded || Date.now(); });
      const iv = setInterval(() => {
        let d, w;
        try { d = f.contentDocument; w = f.contentWindow; } catch (e) { return finish(null, e); }
        if (!d || !w || d.readyState === 'loading' || w.location.href === 'about:blank') { if (Date.now() - t0 > 25000) finish(null, new Error('timeout')); return; }
        const c = findContent(d);
        const len = c ? c.textContent.replace(/\s+/g, '').length + c.querySelectorAll('img').length * 500 : 0;
        stable = len > 0 && len === last ? stable + 1 : 0;
        last = len;
        const enough = c && c.querySelectorAll('p').length >= 3 && len > 300;
        const waitedAfterLoad = loaded && Date.now() - loaded > 2500;
        if ((enough && stable >= 2) || (waitedAfterLoad && len > 0 && stable >= 2)) {
          try {
            const href = w.location.href;
            const data = extract(d, href);
            if (!data) return finish(null, new Error('parse'));
            data.body = document.importNode(data.body, true);
            finish({ data, href });
          } catch (e) { finish(null, e); }
        } else if (Date.now() - t0 > 25000) finish(null, new Error('timeout'));
      }, 200);
      f.src = url;
      document.documentElement.appendChild(f);
    });
  }

  let busy = false;
  async function go(url, push = true) {
    if (!url || busy) return;
    busy = true; app.classList.add('busy');
    try {
      const { data, href } = await loadFrame(url);
      if (push) history.pushState({ hcr: 1 }, '', href);
      render(data);
      if (narrow()) app.classList.remove('mL', 'mR');
    } catch (e) {
      location.href = url; // không lấy được thì mở trang bình thường
    } finally { busy = false; app.classList.remove('busy'); }
  }

  function toggleSide(which) {
    if (narrow()) { const c = 'm' + which; const on = !app.classList.contains(c); app.classList.remove('mL', 'mR'); app.classList.toggle(c, on); return; }
    if (which === 'L') S.left = !S.left; else S.right = !S.right;
    save(); applySettings();
  }
  function showNote(i) {
    S.tab = 'notes';
    if (narrow()) { app.classList.remove('mL'); app.classList.add('mR'); } else S.right = true;
    save(); applySettings();
    const li = R('notes').querySelector(`li[data-n="${i}"]`);
    if (li) { li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); li.classList.add('hl'); setTimeout(() => li.classList.remove('hl'), 1800); }
  }

  function exit() {
    removeEventListener('keydown', onKey, true);
    removeEventListener('popstate', onPop);
    removeEventListener('resize', onResize);
    mq.removeEventListener && mq.removeEventListener('change', applySettings);
    host.remove(); hide.remove();
    document.title = startTitle;
    if (location.href !== startURL) location.reload();
  }
  host.__exit = exit;

  /* ---------- sự kiện ---------- */
  root.addEventListener('click', e => {
    const fn = e.target.closest('sup[data-fn]');
    if (fn) { showNote(+fn.dataset.fn); return; }
    const tocA = e.target.closest('.toc a');
    if (tocA && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) { e.preventDefault(); go(tocA.href); return; }
    const tab = e.target.closest('[data-tab]');
    if (tab) { S.tab = tab.dataset.tab; save(); applySettings(); return; }
    const sg = e.target.closest('.seg button');
    if (sg) { S[sg.parentElement.dataset.g] = sg.dataset.v; save(); applySettings(); return; }
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'home') return; // link thường
    e.preventDefault();
    if (a === 'L' || a === 'R') toggleSide(a);
    else if (a === 'prev') go(D.prev);
    else if (a === 'next') go(D.next);
    else if (a === 'exit') exit();
    else if (a === 'scrim') app.classList.remove('mL', 'mR');
    else if (a === 'theme') { const cur = app.dataset.theme; S.theme = cur === 'dark' ? 'light' : 'dark'; save(); applySettings(); }
    else if (a === 'fs-' || a === 'fs+') { S.fs = Math.max(13, Math.min(30, (S.fs || SITE.fs) + (a === 'fs+' ? 1 : -1))); save(); applySettings(); toast('Cỡ chữ ' + S.fs + 'px'); }
    else if (a === 'top') scroller.scrollTo({ top: 0, behavior: 'smooth' });
    else if (a === 'copy') {
      const t = D.chap + '\n\n' + R('body').innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Đã chép chương'), () => toast('Trình duyệt chặn chép'));
    } else if (a === 'reset') { Object.assign(S, DEF); save(); applySettings(); }
  });
  root.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { S[inp.dataset.s] = +inp.value; save(); applySettings(); }));
  scroller.addEventListener('scroll', onScroll, { passive: true });
  const input = R('input');
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    const v = input.value.trim();
    input.value = '';
    if (!v) { if (D.next) go(D.next); else toast('Đây là chương cuối trên mục lục'); return; }
    const n = parseInt(v.replace(/\D+/g, ''), 10);
    const hit = D.chapters.find(c => c.n === n);
    if (hit) go(hit.u); else toast('Không thấy chương ' + (isNaN(n) ? v : n) + ' trong mục lục trang');
  });

  function onKey(e) {
    const t = e.composedPath()[0];
    const typing = t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable);
    let done = true;
    if (e.key === 'Escape') { if (narrow() && (app.classList.contains('mL') || app.classList.contains('mR'))) app.classList.remove('mL', 'mR'); else exit(); }
    else if (typing || e.ctrlKey || e.metaKey || e.altKey) done = false;
    else if (e.key === 'ArrowLeft') go(D.prev);
    else if (e.key === 'ArrowRight') go(D.next);
    else if (e.key === '[') toggleSide('L');
    else if (e.key === ']') toggleSide('R');
    else if (e.key === ' ' || e.key === 'PageDown' || e.key === 'PageUp' || e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
      const h = scroller.clientHeight * 0.88;
      const m = { ' ': e.shiftKey ? -h : h, PageDown: h, PageUp: -h, ArrowDown: 60, ArrowUp: -60, Home: -1e9, End: 1e9 }[e.key];
      scroller.scrollBy({ top: m, behavior: Math.abs(m) > 1e6 ? 'auto' : 'smooth' });
    } else done = false;
    if (done) { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  const onPop = () => { if (isChap(location.pathname)) go(location.href, false); };
  const onResize = () => { if (!narrow()) app.classList.remove('mL', 'mR'); };
  addEventListener('keydown', onKey, true);
  addEventListener('popstate', onPop);
  addEventListener('resize', onResize);
  mq.addEventListener && mq.addEventListener('change', applySettings);

  document.head.appendChild(hide);
  document.body.appendChild(host);
  applySettings();
  render(first);
  scroller.focus && scroller.setAttribute('tabindex', '-1');
})();
