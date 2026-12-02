// ==UserScript==
// @name         CRM Thailand – New Design (ตัวโหลด)
// @namespace    crm-newdesign
// @version      1.19.0
// @description  โหลดดีไซน์ใหม่ล่าสุดจาก GitHub ทุกครั้งที่เปิดหน้า (อัปเดตถึงเครื่องภายในราว 5 นาที) (ยกเว้น mini POS) ใช้กับ iPhone/Userscripts หรือ Tampermonkey
// @match        https://crm-thailand.getcode.dev/shop/*
// @match        https://crm-thailand-dev.getcode.dev/shop/*
// @exclude      https://crm-thailand.getcode.dev/shop/*/mini-pos*
// @exclude      https://crm-thailand-dev.getcode.dev/shop/*/mini-pos*
// @homepageURL  https://github.com/gbp-funcrowd/new-crm-design
// @updateURL    https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.user.js
// @downloadURL  https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.user.js
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';
  // เปลี่ยนสีหลักของร้าน: ใส่รหัสสี เช่น '#55559D' (ปล่อยว่าง = ใช้สีตั้งต้นในไฟล์ CSS)
  const BRAND = '';
  // ดึงจาก raw.githubusercontent (ไม่ต้องรอ GitHub Pages build, แคชสูงสุด ~5 นาที)
  const CSS_URL = 'https://raw.githubusercontent.com/gbp-funcrowd/new-crm-design/main/crm-newdesign.css';
  const KEY = 'nd-newdesign-css';

  if (/\/shop\/\d+\/mini-pos/.test(location.pathname)) return;
  if (document.getElementById('nd-newdesign')) return;

  let style;
  const put = (css) => {
    const head = document.head || document.documentElement;
    if (!style) {
      style = document.createElement('style');
      style.id = 'nd-newdesign';
      head.appendChild(style);
      if (BRAND) {
        const st = document.createElement('style');
        st.id = 'nd-brand';
        st.textContent = ':root{--nd-brand:' + BRAND + '!important}';
        head.appendChild(st);
      }
    }
    if (style.textContent !== css) style.textContent = css;
  };

  // 1) ใช้ไฟล์ที่จำไว้ก่อน หน้าเว็บจะไม่กระพริบ
  let cached = '';
  try { cached = localStorage.getItem(KEY) || ''; } catch (e) {}
  if (cached) put(cached);

  // 2) ดึงไฟล์ล่าสุด (เปลี่ยนค่าทุกนาทีเพื่อข้ามแคชของเบราว์เซอร์)
  fetch(CSS_URL + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' })
    .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
    .then((css) => {
      if (!css || css.length < 1000) return;
      put(css);
      try { localStorage.setItem(KEY, css); } catch (e) {}
    })
    .catch(() => {
      // สำรอง: ถ้าดึง raw ไม่ได้ ใช้ GitHub Pages แทน
      if (cached) return;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.css?v=' + Math.floor(Date.now() / 600000);
      (document.head || document.documentElement).appendChild(link);
    });


  // ===== แถบเมนูลัดด้านล่าง (หน้าสถิติ) สร้างด้วย JS: ใช้ได้แม้เมนูข้างยังไม่ได้กางกลุ่ม =====
  const TABS = [
    ['main', 'ภาพรวม', '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'],
    ['point', 'คะแนน', '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'],
    ['coupon', 'คูปอง', '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M10 6v12" stroke-dasharray="2 2"/>'],
    ['package', 'แพ็กเกจ', '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>'],
    ['promotion', 'โปรโมชั่น', '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/>'],
    ['wallet', 'วอลเล็ต', '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7l11-3v3"/><circle cx="16" cy="13.5" r="1"/>'],
    ['sales', 'ยอดขาย', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
  ];
  const BAR_CSS = '#nd-tabbar{position:fixed;left:0;right:0;bottom:0;z-index:1040;display:flex;background:rgba(255,255,255,.97);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-top:1px solid rgba(0,0,0,.08);box-shadow:0 -6px 20px -10px rgba(0,0,0,.25);padding:0 0 env(safe-area-inset-bottom);font-family:inherit}' +
    '#nd-tabbar a{flex:1 1 0;min-width:0;height:62px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-decoration:none;color:#6b6f93;font-size:10.5px;font-weight:600;-webkit-tap-highlight-color:transparent}' +
    '#nd-tabbar a svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
    '#nd-tabbar a span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px}' +
    '#nd-tabbar a.on{color:var(--nd-primary,#5254a3)}' +
    '#nd-tabbar a.on svg{background:color-mix(in srgb,var(--nd-primary,#5254a3) 14%,transparent);border-radius:10px;padding:3px 9px;width:40px;height:28px;box-sizing:border-box}' +
    'html.nd-tabbar-on #kt_content{padding-bottom:calc(86px + env(safe-area-inset-bottom))!important}' +
    'html.nd-tabbar-on #kt_scrolltop{bottom:calc(84px + env(safe-area-inset-bottom))!important}' +
    '@media (min-width:992px){#nd-tabbar{display:none!important}html.nd-tabbar-on #kt_content{padding-bottom:0!important}}';
  const RE = /^\/shop\/(\d+)\/admin\/statistics\/(main|point|coupon|package|promotion|wallet|sales)\/?$/;
  let bar, lastPath = '';
  const go = (href) => {
    const side = document.querySelector('#kt_aside a[href$="' + href.replace(/^https?:\/\/[^/]+/, '') + '"]');
    if (side) { side.click(); return; }
    history.pushState({}, '', href);
    dispatchEvent(new PopStateEvent('popstate'));
    setTimeout(() => { if (!document.querySelector('#kt_content')) location.href = href; }, 800);
  };
  const syncBar = () => {
    const path = location.pathname;
    if (path === lastPath && (!bar || bar.isConnected)) return;
    lastPath = path;
    const m = path.match(RE);
    if (!m) { if (bar) bar.remove(); document.documentElement.classList.remove('nd-tabbar-on'); return; }
    if (!document.getElementById('nd-tabbar-css')) {
      const st = document.createElement('style'); st.id = 'nd-tabbar-css'; st.textContent = BAR_CSS; document.head.appendChild(st);
    }
    if (!bar || !bar.isConnected) {
      bar = document.createElement('nav'); bar.id = 'nd-tabbar'; bar.setAttribute('aria-label', 'เมนูลัดสถิติ');
      TABS.forEach(([key, label, icon]) => {
        const a = document.createElement('a');
        a.href = '/shop/' + m[1] + '/admin/statistics/' + key;
        a.dataset.key = key;
        const sideText = document.querySelector('#kt_aside a[href$="/admin/statistics/' + key + '"] .menu-text');
        a.innerHTML = '<svg viewBox="0 0 24 24">' + icon + '</svg><span></span>';
        a.querySelector('span').textContent = (sideText && sideText.textContent.trim()) || label;
        a.addEventListener('click', (e) => { e.preventDefault(); go(a.getAttribute('href')); });
        bar.appendChild(a);
      });
      document.body.appendChild(bar);
    }
    bar.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.key === m[2]));
    document.documentElement.classList.add('nd-tabbar-on');
  };
  const startBar = () => { syncBar(); setInterval(syncBar, 400); };
  if (document.body) startBar(); else document.addEventListener('DOMContentLoaded', startBar, { once: true });

  // ปุ่มย่อ/ขยายภาพปกหน้าแรก (จำค่าไว้ในเครื่อง)
  const COVER_SEL = '#kt_content div[style*="background-size: 100% auto"]';
  const COVER_CSS = COVER_SEL + '{position:relative!important;transition:height .25s ease}' +
    '#nd-cover-btn{position:absolute;top:12px;right:12px;z-index:3;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px 0 10px;border:0;border-radius:999px;background:rgba(255,255,255,.92);color:var(--nd-primary,#5254a3);font:600 13px/1 inherit;font-family:inherit;box-shadow:0 4px 14px -6px rgba(0,0,0,.35);cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#nd-cover-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s}' +
    'html.nd-cover-collapsed:root body:has(#kt_content) ' + COVER_SEL + '{height:64px!important;min-height:0!important;aspect-ratio:auto!important;background-position:center 30%!important}' +
    'html.nd-cover-collapsed:root body:has(#kt_content) ' + COVER_SEL + ' > :not(#nd-cover-btn):not(:has(button[aria-label])){display:none!important}' +
    'html.nd-cover-collapsed:root body:has(#kt_content) ' + COVER_SEL + ' > div:has(> button[aria-label]){top:auto!important;bottom:11px!important;right:12px!important;z-index:3}' +
    'html.nd-cover-collapsed:root body:has(#kt_content) ' + COVER_SEL + '::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(0,0,0,.05));border-radius:inherit;pointer-events:none}' +
    'html.nd-cover-collapsed #nd-cover-btn{top:15px;right:116px}' +
    'html.nd-cover-collapsed #nd-cover-btn svg{transform:rotate(180deg)}';
  const COVER_KEY = 'nd_cover_collapsed';
  const readCollapsed = () => { try { return localStorage.getItem(COVER_KEY) === '1'; } catch (e) { return false; } };
  const syncCover = () => {
    const cover = document.querySelector(COVER_SEL);
    document.documentElement.classList.toggle('nd-cover-collapsed', !!cover && readCollapsed());
    if (!cover || cover.querySelector('#nd-cover-btn')) return;
    if (!document.getElementById('nd-cover-css')) {
      const st = document.createElement('style'); st.id = 'nd-cover-css'; st.textContent = COVER_CSS; document.head.appendChild(st);
    }
    const b = document.createElement('button');
    b.id = 'nd-cover-btn'; b.type = 'button';
    const paint = () => {
      const c = readCollapsed();
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg><span>' + (c ? 'แสดงภาพปก' : 'ย่อภาพปก') + '</span>';
      b.setAttribute('aria-expanded', String(!c));
    };
    paint();
    b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const next = !readCollapsed();
      try { localStorage.setItem(COVER_KEY, next ? '1' : '0'); } catch (err) {}
      document.documentElement.classList.toggle('nd-cover-collapsed', next);
      paint();
    });
    cover.appendChild(b);
  };
  const startCover = () => { syncCover(); setInterval(syncCover, 500); };
  if (document.body) startCover(); else document.addEventListener('DOMContentLoaded', startCover, { once: true });

  // ปุ่มซ่อน/แสดงการ์ดสมาชิกหน้าแรก (จำค่าไว้ในเครื่อง)
  const CARD_SEL = '#kt_content .d-flex.flex-row.w-100.position-relative';
  const CH = 'html.nd-card-collapsed:root body:has(#kt_content) ' + CARD_SEL;
  const CARD_CSS = CARD_SEL + '{position:relative!important}' +
    CARD_SEL + ' > div > div:last-child > div:nth-child(1){padding-right:112px!important}' +
    '#nd-card-btn{position:absolute;top:14px;right:14px;z-index:3;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px 0 10px;border:0;border-radius:999px;background:color-mix(in srgb,var(--nd-primary,#5254a3) 10%,#fff);color:var(--nd-primary,#5254a3);font:600 13px/1 inherit;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#nd-card-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s}' +
    'html.nd-card-collapsed #nd-card-btn svg{transform:rotate(180deg)}' +
    CH + ' > div > div:first-child,' + CH + ' > div > div:last-child > div:is(:nth-child(2),:nth-child(5),:nth-child(6),:nth-child(7)){display:none!important}' +
    CH + ' > div{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;row-gap:10px!important}' +
    CH + ' > div > div:last-child > div:nth-child(1){grid-column:1 / -1!important;grid-row:1!important;align-self:center!important;padding-right:110px}' +
    CH + ' > div > div:last-child > div:nth-child(3){grid-column:1!important;grid-row:2!important}' +
    CH + ' > div > div:last-child > div:nth-child(4){grid-column:2!important;grid-row:2!important}' +
    '@media (min-width:600px){' +
      CH + ' > div{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr) 112px!important}' +
      CH + ' > div > div:last-child > div:nth-child(1){grid-column:1!important;padding-right:0}' +
      CH + ' > div > div:last-child > div:nth-child(3){grid-column:2!important;grid-row:1!important}' +
      CH + ' > div > div:last-child > div:nth-child(4){grid-column:3!important;grid-row:1!important}' +
      'html.nd-card-collapsed #nd-card-btn{top:50%;transform:translateY(-50%)}' +
    '}';
  const CARD_KEY = 'nd_card_collapsed';
  const readCard = () => { try { return localStorage.getItem(CARD_KEY) === '1'; } catch (e) { return false; } };
  const syncCard = () => {
    const card = document.querySelector(CARD_SEL);
    document.documentElement.classList.toggle('nd-card-collapsed', !!card && readCard());
    if (!card || card.querySelector('#nd-card-btn')) return;
    if (!document.getElementById('nd-card-css')) {
      const st = document.createElement('style'); st.id = 'nd-card-css'; st.textContent = CARD_CSS; document.head.appendChild(st);
    }
    const b = document.createElement('button');
    b.id = 'nd-card-btn'; b.type = 'button';
    const paint = () => {
      const c = readCard();
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg><span>' + (c ? 'แสดงการ์ด' : 'ซ่อนการ์ด') + '</span>';
      b.setAttribute('aria-expanded', String(!c));
    };
    paint();
    b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const next = !readCard();
      try { localStorage.setItem(CARD_KEY, next ? '1' : '0'); } catch (err) {}
      document.documentElement.classList.toggle('nd-card-collapsed', next);
      paint();
    });
    card.appendChild(b);
  };
  const startCard = () => { syncCard(); setInterval(syncCard, 500); };
  if (document.body) startCard(); else document.addEventListener('DOMContentLoaded', startCard, { once: true });

  // กล่องพรีวิวหน้าจอสมาชิก (เช่น registration-perks: กรอบมือถือ 300px) ไม่ใช่ชื่อหน้า: ห้ามใส่ไอคอน/ปุ่มย้อนกลับในนั้น
  const PREVIEW_SEL = 'div[style*="min-height: 600px"][style*="width: 300px"]';
  // ไอคอนเมนูหน้าชื่อหน้า: ใช้ไอคอนของเมนูข้างที่กำลังเปิดอยู่
  const ICON_CSS = '[data-nd-ic]{display:flex!important;align-items:center;gap:12px}' +
    '[data-nd-ic]::before{content:"";flex:none;width:40px;height:40px;border-radius:12px;background:color-mix(in srgb,var(--nd-primary,#5254a3) 12%,#fff) var(--nd-ic-img) center/22px 22px no-repeat}' +
    '@media (max-width:767.98px){[data-nd-ic]::before{width:34px;height:34px;border-radius:10px;background-size:19px 19px}}';
  let icCache = { key: '', url: '' };
  const menuIconUrl = () => {
    const here = location.pathname.replace(/\/$/, '');
    const link = [...document.querySelectorAll('#kt_aside a.menu-link[href]')].find((a) => { try { return new URL(a.href).pathname.replace(/\/$/, '') === here; } catch (e) { return false; } });
    const li = (link && link.closest('li')) || document.querySelector('#kt_aside li.menu-item-active');
    let store = {}; try { store = JSON.parse(localStorage.getItem('nd_title_icons2') || '{}'); } catch (e) {}
    const remember = (u) => { if (u && store[here] !== u) { store[here] = u; try { localStorage.setItem('nd_title_icons2', JSON.stringify(store)); } catch (e) {} } return u; };
    if (!li) return store[here] || '';
    let n = li, svg = li.querySelector(':scope > .menu-link svg:not(.nd-pin svg)');
    while (!svg && (n = n.previousElementSibling)) {
      if (n.querySelector(':scope > a.menu-link[href]')) continue;
      svg = n.querySelector(':scope > .menu-link svg');
    }
    if (!svg) return store[here] || '';
    const key = location.pathname + '|' + svg.innerHTML.length;
    if (icCache.key === key) return remember(icCache.url);
    const c = svg.cloneNode(true);
    c.querySelectorAll('style').forEach((x) => x.remove());
    c.removeAttribute('class'); c.removeAttribute('id'); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const col = (getComputedStyle(document.documentElement).getPropertyValue('--nd-primary') || '').trim();
    const probe = document.createElement('span'); probe.style.color = col || '#5254a3'; document.body.appendChild(probe);
    const rgb = getComputedStyle(probe).color; probe.remove();
    c.querySelectorAll('path, circle, rect, polygon, polyline, ellipse, line').forEach((x) => { x.removeAttribute('class'); if (x.getAttribute('fill') !== 'none') x.setAttribute('fill', rgb); if (x.getAttribute('stroke') && x.getAttribute('stroke') !== 'none') x.setAttribute('stroke', rgb); });
    const url = 'url("data:image/svg+xml,' + encodeURIComponent(c.outerHTML).replace(/'/g, '%27') + '")';
    icCache = { key, url };
    return remember(url);
  };
  const syncIcon = () => {
    const content = document.getElementById('kt_content');
    const old = content && content.querySelector('[data-nd-ic]');
    if (!content) return;
    if (!document.getElementById('nd-icon-css')) { const st = document.createElement('style'); st.id = 'nd-icon-css'; st.textContent = ICON_CSS; document.head.appendChild(st); }
    const cr = content.getBoundingClientRect();
    const h = [...content.querySelectorAll('h1,h2,h3,h4,.card-title,.card-label')].find((e) => e.offsetParent && !e.closest('#nd-back') && !e.closest('.modal, .MuiDialog-root') && !e.closest(PREVIEW_SEL) && (e.textContent || '').trim().length > 0 && (e.textContent || '').trim().length < 80 && e.getBoundingClientRect().top - cr.top < 400);
    const url = h ? menuIconUrl() : '';
    if (old && (old !== h || !url)) { old.removeAttribute('data-nd-ic'); old.style.removeProperty('--nd-ic-img'); }
    if (!h || !url) return;
    if (!h.hasAttribute('data-nd-ic')) h.setAttribute('data-nd-ic', '');
    if (h.style.getPropertyValue('--nd-ic-img') !== url) h.style.setProperty('--nd-ic-img', url);
  };
  const startIcon = () => { syncIcon(); setInterval(syncIcon, 600); };
  if (document.body) startIcon(); else document.addEventListener('DOMContentLoaded', startIcon, { once: true });

  // หน้าฟอร์มสั้นๆ ที่โล่ง: ใส่ภาพปกร้าน (จำจากหน้าแรก) เป็นกล่องปกด้านบนแบบเดียวกับหน้าแรก (เต็มกว้าง สูง 176px มุมล่างโค้ง)
  const BAND_CSS = '#kt_content#kt_content[data-nd-cover-page]{position:relative!important;padding-top:192px!important}' +
    '#kt_content[data-nd-cover-page]::before{content:"";position:absolute;left:0;right:0;top:0;height:176px;z-index:0;pointer-events:none;border-radius:0 0 28px 28px;background:var(--nd-cover-img) center/cover no-repeat}' +
    '@media (min-width:768px){#kt_content#kt_content[data-nd-cover-page]{padding-top:256px!important}#kt_content[data-nd-cover-page]::before{height:240px}}';
  const shopKey = () => { const m = location.pathname.match(/^\/shop\/([^/]+)/); return m ? 'nd_cover_' + m[1] : ''; };
  const syncBand = () => {
    const content = document.getElementById('kt_content');
    if (!content) return;
    const key = shopKey();
    const cov = document.querySelector(COVER_SEL);
    const on = content.hasAttribute('data-nd-cover-page');
    const off = () => { if (on) { content.removeAttribute('data-nd-cover-page'); content.style.removeProperty('--nd-cover-img'); } };
    if (cov) {
      const bg = cov.style.backgroundImage || getComputedStyle(cov).backgroundImage;
      if (key && bg && bg.startsWith('url(')) { try { if (localStorage.getItem(key) !== bg) localStorage.setItem(key, bg); } catch (e) {} }
      return off();
    }
    let url = ''; try { url = key ? localStorage.getItem(key) || '' : ''; } catch (e) {}
    const h = content.querySelector('[data-nd-back-title], [data-nd-ic]');
    if (!url || !h || content.querySelector(PREVIEW_SEL)) return off();
    let card = null;
    const cw = content.getBoundingClientRect().width;
    for (let n = h.parentElement; n && n !== content; n = n.parentElement) {
      if (getComputedStyle(n).backgroundColor === 'rgb(255, 255, 255)' && n.getBoundingClientRect().width > cw * 0.8) { card = n; break; }
    }
    // ใส่เฉพาะหน้าที่มีกล่องเดียวและเตี้ยกว่า 70% ของจอ (หน้าที่เนื้อหายาวไม่ต้องมีปก)
    const more = (n) => { for (; n && n !== content; n = n.parentElement) { for (let x = n.nextElementSibling; x; x = x.nextElementSibling) { if (x.offsetHeight > 40) return true; } } return false; };
    if (!card || card.getBoundingClientRect().height > window.innerHeight * 0.7 || more(card)) return off();
    if (!document.getElementById('nd-band-css')) { const st = document.createElement('style'); st.id = 'nd-band-css'; st.textContent = BAND_CSS; document.head.appendChild(st); }
    if (!on) content.setAttribute('data-nd-cover-page', '');
    if (content.style.getPropertyValue('--nd-cover-img') !== url) content.style.setProperty('--nd-cover-img', url);
  };
  // ช่องเบอร์โทร: ให้มือถือเปิดแป้นตัวเลขโทรศัพท์ (inputmode=tel) — ดูจาก label / placeholder / name ของช่อง
  const PHONE_RE = /เบอร์|โทรศัพท์|เบอร์โทร|phone|mobile|^tel/i;
  const syncPhone = () => {
    document.querySelectorAll('#kt_content input:not([inputmode]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), .modal input:not([inputmode]), .MuiDialog-root input:not([inputmode])').forEach((i) => {
      if (i.type && !/^(text|tel|number|search)$/.test(i.type)) return;
      const fc = i.closest('.MuiFormControl-root, .MuiAutocomplete-root, .form-group');
      const lab = (i.id && document.querySelector('label[for="' + CSS.escape(i.id) + '"]')) || (fc && fc.querySelector('label'));
      const txt = [i.name, i.placeholder, i.getAttribute('aria-label'), lab && lab.textContent, fc && fc.getAttribute('name')].filter(Boolean).join(' ');
      if (PHONE_RE.test(txt)) { i.setAttribute('inputmode', 'tel'); if (!i.getAttribute('autocomplete')) i.setAttribute('autocomplete', 'tel'); }
    });
  };
  setInterval(syncPhone, 800);
  const startBand = () => { syncBand(); setInterval(syncBand, 700); };
  if (document.body) startBand(); else document.addEventListener('DOMContentLoaded', startBand, { once: true });

  // ปักหมุดเมนูในแถบข้าง (จำไว้ในเครื่อง)
  const PIN_KEY = 'nd_pins';
  const PIN_SVG = '';
  const PIN_MASK = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M9 4h6l-1 6 3 3v2h-4v5l-1 1-1-1v-5H7v-2l3-3z%27/%3E%3C/svg%3E")';
  const PIN_MASK_ON = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27black%27 stroke=%27black%27 stroke-width=%272%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M9 4h6l-1 6 3 3v2h-4v5l-1 1-1-1v-5H7v-2l3-3z%27/%3E%3C/svg%3E")';
  const PIN_CSS = '#kt_aside a.menu-link{position:relative}' +
    '.nd-pin{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:#fff;opacity:0;cursor:pointer;transition:opacity .15s,background .15s;padding:0}' +
    '.nd-pin::before{content:"";width:15px;height:15px;background:currentColor;-webkit-mask:' + PIN_MASK + ' center/contain no-repeat;mask:' + PIN_MASK + ' center/contain no-repeat}' +
    '.nd-pin.on::before{-webkit-mask-image:' + PIN_MASK_ON + ';mask-image:' + PIN_MASK_ON + '}' +
    '.nd-pin:hover{background:rgba(255,255,255,.16)}' +
    '#kt_aside a.menu-link:hover .nd-pin,.nd-pin.on{opacity:.9}' +
    '@media (hover:none){.nd-pin{opacity:.45}}' +
    '#nd-pins-head .menu-section-text,#nd-pins-head{color:rgba(255,255,255,.6);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:10px 16px 4px;list-style:none}' +
    'li.nd-pin-item > a.menu-link{display:flex!important;align-items:center;gap:10px;padding:8px 40px 8px 16px!important;border-radius:12px;color:#fff;text-decoration:none}' +
    'li.nd-pin-item > a.menu-link:hover{background:rgba(255,255,255,.1)}' +
    'li.nd-pin-item.active > a.menu-link{background:rgba(255,255,255,.18)}' +
    'li.nd-pin-item .nd-pin-ic{flex:none;width:22px;height:22px;background:#fff;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat;opacity:.9}' +
    'li.nd-pin-item .nd-pin-tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;font-weight:500}' +
    '#nd-pins-sep{list-style:none;height:1px;margin:8px 16px;background:rgba(255,255,255,.15)}';
  const readPins = () => { try { return JSON.parse(localStorage.getItem(PIN_KEY) || '[]'); } catch (e) { return []; } };
  const writePins = (a) => { try { localStorage.setItem(PIN_KEY, JSON.stringify(a)); } catch (e) {} };
  const pathOf = (href) => { try { return new URL(href, location.href).pathname.replace(/\/$/, ''); } catch (e) { return href; } };
  const groupSvgUrl = (li) => {
    let n = li, svg = li.querySelector(':scope > .menu-link svg');
    while (!svg && (n = n.previousElementSibling)) { if (n.querySelector(':scope > a.menu-link[href]')) continue; svg = n.querySelector(':scope > .menu-link svg'); }
    if (!svg) return '';
    const c = svg.cloneNode(true); c.querySelectorAll('style').forEach((x) => x.remove());
    c.removeAttribute('class'); c.removeAttribute('id'); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.querySelectorAll('path, circle, rect, polygon, polyline, ellipse, line').forEach((x) => { x.removeAttribute('class'); if (x.getAttribute('fill') !== 'none') x.setAttribute('fill', '#000'); });
    return 'url("data:image/svg+xml,' + encodeURIComponent(c.outerHTML).replace(/'/g, '%27') + '")';
  };
  const spaGo = (href) => { const u = new URL(href, location.href); if (u.pathname === location.pathname) return; history.pushState({}, '', u.pathname + u.search); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); };
  const togglePin = (a) => {
    const li = a.closest('li'); const href = pathOf(a.getAttribute('href'));
    let pins = readPins(); const i = pins.findIndex((p) => p.href === href);
    if (i >= 0) pins.splice(i, 1); else pins.push({ href, text: (a.textContent || '').trim(), ic: li ? groupSvgUrl(li) : '' });
    writePins(pins); renderPins(true);
  };
  let pinSig = '';
  const renderPins = (force) => {
    const nav = document.querySelector('#kt_aside ul.menu-nav'); if (!nav) return;
    const pins = readPins(); const here = location.pathname.replace(/\/$/, '');
    const sig = JSON.stringify(pins.map((p) => p.href)) + here;
    const head = document.getElementById('nd-pins-head');
    if (!force && sig === pinSig && (pins.length ? head && head.parentNode === nav && nav.firstElementChild === head : !head)) return;
    pinSig = sig;
    nav.querySelectorAll('#nd-pins-head, li.nd-pin-item, #nd-pins-sep').forEach((x) => x.remove());
    if (!pins.length) return;
    const frag = document.createDocumentFragment();
    const h = document.createElement('li'); h.id = 'nd-pins-head'; h.textContent = 'ปักหมุด'; frag.appendChild(h);
    pins.forEach((p) => {
      const li = document.createElement('li'); li.className = 'nd-pin-item' + (p.href === here ? ' active' : '');
      const a = document.createElement('a'); a.className = 'menu-link'; a.href = p.href;
      a.innerHTML = '<span class="nd-pin-ic"></span><span class="nd-pin-tx"></span>';
      if (p.ic) a.firstChild.style.setProperty('--ic', p.ic); else a.firstChild.style.display = 'none';
      a.querySelector('.nd-pin-tx').textContent = p.text;
      a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); spaGo(p.href); renderPins(true); });
      const b = document.createElement('button'); b.type = 'button'; b.className = 'nd-pin on'; b.title = 'เลิกปักหมุด'; b.innerHTML = PIN_SVG;
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); writePins(readPins().filter((x) => x.href !== p.href)); renderPins(true); });
      a.appendChild(b); li.appendChild(a); frag.appendChild(li);
    });
    const sep = document.createElement('li'); sep.id = 'nd-pins-sep'; frag.appendChild(sep);
    nav.insertBefore(frag, nav.firstChild);
  };
  const syncPins = () => {
    if (!document.getElementById('kt_aside')) return;
    if (!document.getElementById('nd-pin-css')) { const st = document.createElement('style'); st.id = 'nd-pin-css'; st.textContent = PIN_CSS; document.head.appendChild(st); }
    const pinned = new Set(readPins().map((p) => p.href));
    document.querySelectorAll('#kt_aside li:not(.nd-pin-item) > a.menu-link[href]').forEach((a) => {
      let b = a.querySelector(':scope > .nd-pin');
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'nd-pin'; b.innerHTML = PIN_SVG;
        b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); togglePin(a); });
        a.appendChild(b);
      }
      const on = pinned.has(pathOf(a.getAttribute('href')));
      if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
      const tt = on ? 'เลิกปักหมุด' : 'ปักหมุดเมนูนี้'; if (b.title !== tt) b.title = tt;
    });
    renderPins(false);
  };
  const startPins = () => { syncPins(); setInterval(syncPins, 700); };
  if (document.body) startPins(); else document.addEventListener('DOMContentLoaded', startPins, { once: true });

  // เมนู "สร้างสมาชิก" ต่อจาก "เพิ่มสมาชิก" (ไปหน้า /admin/customers/create)
  const syncCreateMember = () => {
    const inv = document.querySelector('#kt_aside li:not(.nd-pin-item) > a.menu-link[href$="/invite"]');
    if (!inv) return;
    const li = inv.parentElement;
    const href = inv.getAttribute('href').replace(/\/invite$/, '/admin/customers/create');
    let mine = document.getElementById('nd-create-member');
    if (!mine || mine.previousElementSibling !== li) {
      if (mine) mine.remove();
      mine = li.cloneNode(true); mine.id = 'nd-create-member';
      mine.classList.remove('menu-item-active');
      const a = mine.querySelector(':scope > a.menu-link');
      a.setAttribute('href', href);
      a.querySelectorAll('.nd-pin').forEach((b) => b.remove());
      const tx = a.querySelector('.menu-text'); if (tx) tx.textContent = 'สร้างสมาชิก';
      a.addEventListener('click', (e) => {
        if (e.target.closest('.nd-pin') || e.metaKey || e.ctrlKey) return;
        e.preventDefault(); spaGo(href);
        const ov = document.querySelector('.aside-overlay'); if (ov && document.getElementById('kt_aside').classList.contains('aside-on')) ov.click();
      });
      li.after(mine);
    }
    const on = location.pathname.replace(/\/$/, '') === href;
    if (mine.classList.contains('menu-item-active') !== on) mine.classList.toggle('menu-item-active', on);
    const a = mine.querySelector(':scope > a.menu-link'), ref = li.parentElement.querySelector(':scope > li:not(.menu-item-active):not(#nd-create-member):not(.nd-pin-item) > a.menu-link[href]');
    // เขียนสไตล์เฉพาะตอนที่ต่างจากเดิม: เขียนซ้ำทุก 0.7 วินาทีทำให้ทั้งหน้าคำนวณสไตล์ใหม่ตลอด (เมนูกดช้า)
    const same = (el, src) => { const v = src.getAttribute('style') || ''; if ((el.getAttribute('style') || '') !== v) { if (v) el.setAttribute('style', v); else el.removeAttribute('style'); } };
    if (a && ref) { same(a, ref); const t1 = a.querySelector('.menu-text'), t2 = ref.querySelector('.menu-text'); if (t1 && t2) same(t1, t2); }
  };
  const startCreateMember = () => { syncCreateMember(); setInterval(syncCreateMember, 700); };
  if (document.body) startCreateMember(); else document.addEventListener('DOMContentLoaded', startCreateMember, { once: true });

  // พื้นหลังที่ร้านตั้งเอง (เปลี่ยนธีมสี > พื้นหลัง): บอก CSS ว่าเป็นขาว / สว่าง / มืด
  // html[data-nd-bg="white|light|dark"]: ขาว = การ์ดไม่มีกรอบ/เงา, มืด = ตัวหนังสือนอกการ์ดเป็นสีขาว
  const bgCache = {};
  const lumOf = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const imgLum = (url) => {
    if (url in bgCache) return bgCache[url];
    bgCache[url] = null;
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = 16; c.height = 16;
        const x = c.getContext('2d'); x.drawImage(im, 0, 0, 16, 16);
        const d = x.getImageData(0, 0, 16, 16).data; let t = 0;
        for (let i = 0; i < d.length; i += 4) t += lumOf(d[i], d[i + 1], d[i + 2]);
        bgCache[url] = t / (d.length / 4);
      } catch (e) { bgCache[url] = 0.1; } // อ่านรูปไม่ได้ ถือว่ามืดไว้ก่อน (ตัวหนังสือขาวมีเงา อ่านได้ทั้งบนรูปสว่างและมืด)
      syncBg();
    };
    im.onerror = () => { bgCache[url] = 0.1; syncBg(); };
    im.src = url;
    return null;
  };
  const syncBg = () => {
    const w = document.getElementById('kt_wrapper'); const root = document.documentElement;
    let mode = '';
    if (w && /background/.test(w.getAttribute('style') || '')) {
      const cs = getComputedStyle(w);
      const m = (cs.backgroundImage || '').match(/url\(["']?(.*?)["']?\)/);
      let L = null;
      if (m) L = imgLum(m[1]);
      else { const c = (cs.backgroundColor || '').match(/[\d.]+/g); if (c && (c[3] === undefined || +c[3] > 0.5)) L = lumOf(+c[0], +c[1], +c[2]); }
      if (L !== null) mode = !m && L > 0.97 ? 'white' : L > 0.4 ? 'light' : 'dark';
    }
    if ((root.getAttribute('data-nd-bg') || '') !== mode) { if (mode) root.setAttribute('data-nd-bg', mode); else root.removeAttribute('data-nd-bg'); }
  };
  const startBg = () => { syncBg(); setInterval(syncBg, 1000); };
  if (document.body) startBg(); else document.addEventListener('DOMContentLoaded', startBg, { once: true });

  // สีที่ร้านตั้งเอง (เปลี่ยนธีมสี > แถบด้านบน / แถบเมนู / หน้าหลัก) ใช้เป็นหลัก ถ้าต่างจากค่าเริ่มต้นของระบบ
  // เว็บเขียนสีที่ตั้งไว้เป็น inline style; สคริปต์คัดลอกค่าเป็นตัวแปร CSS บน <html> + data-nd-shop-* ให้ CSS ใช้แทนสีดีไซน์
  // เขียนเฉพาะตอนค่าเปลี่ยน (ทุกการเขียนทำให้ทั้งหน้าคำนวณสไตล์ใหม่)
  const SHOP_DEF = { nav: 'rgb(26, 26, 39)', aside: 'rgb(30, 30, 45)', hbg: 'rgb(255, 255, 255)', htext: 'rgb(26, 26, 39)', hnum: 'rgb(21, 183, 179)' };
  const inlineOf = (el, prop) => (el && el.style && el.style[prop]) || '';
  const setShop = (key, val) => {
    const root = document.documentElement, attr = 'data-nd-shop-' + key, v = '--nd-shop-' + key;
    const on = !!val && val !== SHOP_DEF[key];
    if (on) {
      const c = val.match(/[\d.]+/g) || [], tone = c.length >= 3 && lumOf(+c[0], +c[1], +c[2]) > 0.4 ? 'light' : 'dark';
      if (root.style.getPropertyValue(v) !== val) root.style.setProperty(v, val);
      if (root.getAttribute(attr) !== tone) root.setAttribute(attr, tone);
    } else if (root.hasAttribute(attr)) { root.removeAttribute(attr); root.style.removeProperty(v); }
  };
  const syncShop = () => {
    setShop('nav', inlineOf(document.getElementById('kt_header') || document.getElementById('kt_header_mobile'), 'backgroundColor'));
    setShop('aside', inlineOf(document.getElementById('kt_aside'), 'backgroundColor'));
    const card = document.querySelector('#kt_content .d-flex.flex-row.w-100.position-relative');
    if (!card) return; // หน้าอื่นไม่มีการ์ดสมาชิก: คงค่าเดิมไว้
    setShop('hbg', inlineOf(card, 'backgroundColor'));
    const info = card.querySelector(':scope > div > div:last-child');
    setShop('htext', inlineOf(info && info.querySelector(':scope > div:first-child label'), 'color'));
    setShop('hnum', inlineOf(info && info.querySelector(':scope > div:nth-child(3) > label:nth-child(2)'), 'color'));
  };
  const startShop = () => { syncShop(); setInterval(syncShop, 1000); };
  if (document.body) startShop(); else document.addEventListener('DOMContentLoaded', startShop, { once: true });

  // เวอร์ชันสคริปต์ โชว์ท้ายเมนูข้างคู่กับเวอร์ชันดีไซน์ (CSS อ่าน attr(data-nd-js) ของ ul.menu-nav)
  const ND_JS_VER = '1.19.0';
  setInterval(() => { const a = document.querySelector('#kt_aside .aside-menu ul.menu-nav'); if (a && a.getAttribute('data-nd-js') !== ND_JS_VER) a.setAttribute('data-nd-js', ND_JS_VER); }, 1000);

  // ปุ่มย้อนกลับทุกหน้า (แสดงเมื่อมาจากหน้าก่อนในเว็บนี้ และหน้านั้นยังไม่มีปุ่มย้อนกลับ)
  const IDX = '__ndIdx';
  const curIdx = () => (history.state && typeof history.state[IDX] === 'number') ? history.state[IDX] : 0;
  const origPush = history.pushState;
  history.pushState = function (state, title, url) {
    const next = curIdx() + 1;
    const st = (state && typeof state === 'object') ? Object.assign({}, state, { [IDX]: next }) : { [IDX]: next, __ndOrig: state };
    return origPush.call(this, st, title, url);
  };
  const origReplace = history.replaceState;
  history.replaceState = function (state, title, url) {
    const keep = curIdx();
    const st = (state && typeof state === 'object') ? Object.assign({}, state, { [IDX]: keep }) : (keep ? { [IDX]: keep, __ndOrig: state } : state);
    return origReplace.call(this, st, title, url);
  };
  const fromSite = (() => { try { const r = new URL(document.referrer); return r.origin === location.origin && r.pathname !== location.pathname; } catch (e) { return false; } })();
  const BACK_CSS = '#nd-back{display:inline-flex!important;align-self:flex-start;width:auto!important;flex:none;align-items:center;gap:6px;height:36px;margin:14px 0 2px var(--nd-gutter,16px);padding:0 14px 0 12px;border:1px solid var(--nd-line,rgba(0,0,0,.08));border-radius:999px;background:#fff;color:var(--nd-primary,#5254a3);font-family:inherit;font-size:14px!important;font-weight:600;line-height:1;box-shadow:0 2px 8px -4px rgba(0,0,0,.18);cursor:pointer;-webkit-tap-highlight-color:transparent;position:relative;z-index:2}' +
    '#nd-back svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    '#nd-back:active{background:var(--nd-tint,#f3f3fa)}' +
    '#kt_content{position:relative}#nd-back.nd-inline{position:absolute!important;margin:0!important;z-index:3}[data-nd-back-title]{padding-right:calc(var(--nd-back-w,104px) + 12px)!important}' +
    '@media (min-width:992px){#nd-back{margin-left:20px;margin-top:28px}}';
  // หน้าแรก (/shop/<id>, /shop/<id>/home…) และหน้า login ไม่ต้องมีปุ่มย้อนกลับ; หน้าที่มีภาพปกร้านก็ถือเป็นหน้าแรก
  const NO_BACK = /^\/shop\/[^/]+(\/(home|login)(\/.*)?)?\/?$/i;
  const isNoBack = () => NO_BACK.test(location.pathname) || !!document.querySelector(COVER_SEL);
  const hasOwnBack = (root) => [...root.querySelectorAll('button, a, .btn')].some((el) => el.id !== 'nd-back' && el.offsetParent !== null && (/ย้อนกลับ|กลับ$/.test((el.textContent || '').trim()) || el.querySelector('.fa-arrow-left, .fa-chevron-left, [data-testid="ArrowBackIcon"], [data-testid="ArrowBackIosNewIcon"]')));
  // วางปุ่มย้อนกลับไว้ขวามือ บรรทัดเดียวกับชื่อหน้า (ถ้ามีปุ่มอื่นอยู่ขวาแล้ว จะวางไว้ซ้ายของปุ่มนั้น)
  const placeBack = (content, btn) => {
    const prev = content.querySelector('[data-nd-back-title]');
    const cr = content.getBoundingClientRect();
    const h = [...content.querySelectorAll('h1,h2,h3,h4,.card-title,.card-label')].find((e) => e.offsetParent && !e.closest('#nd-back') && !e.closest('.modal, .MuiDialog-root') && !e.closest(PREVIEW_SEL) && (e.textContent || '').trim().length > 0 && (e.textContent || '').trim().length < 80 && e.getBoundingClientRect().top - cr.top < 400);
    if (prev && prev !== h) prev.removeAttribute('data-nd-back-title');
    if (!h) {
      // หน้าไม่มีชื่อหน้า แต่มีกรอบพรีวิว (registration-perks): วางปุ่มไว้มุมขวาบนในกล่องขาว บรรทัดเดียวกับชื่อที่ CSS ใส่ให้
      const pv = content.querySelector(PREVIEW_SEL);
      const card = pv && pv.parentElement && pv.parentElement.parentElement;
      if (card && card !== content) {
        btn.classList.add('nd-inline');
        const kr = card.getBoundingClientRect(), ks = getComputedStyle(card);
        btn.style.top = Math.round(kr.top + (parseFloat(ks.paddingTop) || 0) + (44 - (btn.offsetHeight || 36)) / 2 - cr.top) + 'px';
        btn.style.left = Math.round(kr.right - (parseFloat(ks.paddingRight) || 0) - btn.offsetWidth - cr.left) + 'px';
        return;
      }
      btn.classList.remove('nd-inline'); btn.style.top = btn.style.left = ''; return;
    }
    h.setAttribute('data-nd-back-title', '');
    btn.classList.add('nd-inline');
    const hr = h.getBoundingClientRect();
    const line = Math.min(hr.height, 30);
    const cy = hr.top + line / 2;
    // เริ่มจากกล่องที่ครอบชื่อหน้า (ชื่อหน้าเองอาจกว้างเกิน 60% เพราะมี padding เผื่อปุ่ม แล้วปุ่มจะไปติดท้ายชื่อแทนที่จะชิดขวา)
    let row = h.parentElement && h.parentElement !== content ? h.parentElement : h;
    while (row.parentElement && row.parentElement !== content && row.getBoundingClientRect().width < cr.width * 0.6) row = row.parentElement;
    const rr = row.getBoundingClientRect();
    let ny = 0;
    let right = row.hasAttribute('data-nd-back-title') ? rr.right : rr.right - (parseFloat(getComputedStyle(row).paddingRight) || 0);
    right = Math.min(right, cr.right - 20);
    (row.parentElement && row.parentElement !== content ? row.parentElement : row).querySelectorAll('button, a.btn, .btn').forEach((el) => {
      if (el === btn || !el.offsetParent) return;
      const r = el.getBoundingClientRect();
      if (r.left > hr.left + 40 && Math.abs(r.top + r.height / 2 - cy) < 30 && r.left - 12 < right) { right = r.left - 12; ny = r.top + r.height / 2; }
    });
    btn.style.top = Math.round((ny || cy) - (btn.offsetHeight || 36) / 2 - cr.top) + 'px';
    btn.style.left = Math.round(right - btn.offsetWidth - cr.left) + 'px';
  };
  const syncBack = () => {
    const content = document.getElementById('kt_content');
    let btn = document.getElementById('nd-back');
    const want = content && !isNoBack() && (curIdx() > 0 || fromSite) && !hasOwnBack(content);
    if (!want) {
      if (btn) btn.remove();
      document.querySelectorAll('[data-nd-back-title]').forEach((h) => h.removeAttribute('data-nd-back-title'));
      return;
    }
    if (btn && btn.parentNode === content && content.firstElementChild === btn) { placeBack(content, btn); return; }
    if (!document.getElementById('nd-back-css')) {
      const st = document.createElement('style'); st.id = 'nd-back-css'; st.textContent = BACK_CSS; document.head.appendChild(st);
    }
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'nd-back'; btn.type = 'button';
      btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 18l-6-6 6-6"/></svg><span>ย้อนกลับ</span>';
      btn.addEventListener('click', (e) => { e.preventDefault(); if (curIdx() > 0 || fromSite) history.back(); });
    }
    content.insertBefore(btn, content.firstChild);
    placeBack(content, btn);
  };
  const startBack = () => { syncBack(); setInterval(syncBack, 500); };
  if (document.body) startBack(); else document.addEventListener('DOMContentLoaded', startBack, { once: true });


  // ตัวเลขแกน Y ของกราฟ: 2828586 -> 2.8M, 63238000 -> 63M, 8000 -> 8,000
  const ndFmt = (n) => { const v = Math.abs(n); if (v >= 1e6) return +(n / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M'; if (v >= 1e4) return +(n / 1e3).toFixed(0) + 'K'; return n.toLocaleString('en-US'); };
  const fmtAxis = () => document.querySelectorAll('#kt_content .apexcharts-yaxis-label tspan').forEach((t) => {
    const s = t.textContent.trim(); if (/^-?\d{4,}(\.\d+)?$/.test(s)) t.textContent = ndFmt(+s);
  });
  const startFmt = () => setInterval(fmtAxis, 700);
  if (document.body) startFmt(); else document.addEventListener('DOMContentLoaded', startFmt, { once: true });


  // กราฟ ApexCharts ที่เว็บกำหนดความกว้างตายตัว (เช่น 300px บนมือถือ) → ให้ขยายเต็มกล่อง
  const apexOf = (el) => {
    const k = Object.keys(el).find((x) => x.startsWith('__reactFiber'));
    let f = k && el[k] ? el[k].return : null;
    for (let i = 0; i < 3 && f; i++, f = f.return) {
      for (let s = f.memoizedState; s; s = s.next) {
        const v = s.memoizedState;
        if (v && v.current && typeof v.current.updateOptions === 'function' && v.current.el === el) return v.current;
      }
    }
    return null;
  };
  const fixApexWidth = () => {
    let changed = false;
    document.querySelectorAll('#kt_content .apexcharts-canvas').forEach((c) => {
      const ch = c.parentElement && apexOf(c.parentElement);
      if (!ch || !ch.w || !ch.w.config) return;
      const cfg = ch.w.config;
      const resp = Array.isArray(cfg.responsive) ? cfg.responsive : [];
      const respW = resp.some((r) => r && r.options && r.options.chart && r.options.chart.width != null);
      if (typeof cfg.chart.width !== 'number' && !respW) return;
      const clean = resp.map((r) => {
        if (!r || !r.options || !r.options.chart || r.options.chart.width == null) return r;
        const chart = Object.assign({}, r.options.chart); delete chart.width;
        return Object.assign({}, r, { options: Object.assign({}, r.options, { chart }) });
      });
      try { ch.updateOptions({ chart: { width: '100%' }, responsive: clean }, false, false); changed = true; } catch (e) {}
    });
    if (changed) setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
  };
  const startApexW = () => setInterval(fixApexWidth, 400);
  if (document.body) startApexW(); else document.addEventListener('DOMContentLoaded', startApexW, { once: true });


  // ป้ายช่องทางในหน้าแจ้งเตือน (Sent to): ติด data-nd-ch ให้ CSS ใส่ไอคอน LINE / Telegram
  const tagChannels = () => document.querySelectorAll('#kt_content table[style*="--col-sentTo-size"] td[data-index="3"] .d-flex > div:not([data-nd-ch])').forEach((d) => {
    const t = d.textContent.trim().toLowerCase();
    d.dataset.ndCh = t.includes('telegram') ? 'telegram' : t.includes('line') ? 'line' : 'other';
  });
  const startTag = () => setInterval(tagChannels, 700);
  if (document.body) startTag(); else document.addEventListener('DOMContentLoaded', startTag, { once: true });


  // แท็บแบบปุ่ม MUI (เช่น upload-file): ติด data-nd-active ให้ปุ่มที่เลือกอยู่ (เว็บบอกด้วยเส้นใต้ 2px)
  const tagTabs = () => document.querySelectorAll('#kt_content .MuiBox-root > button.MuiButton-textPrimary').forEach((b) => {
    const cs = getComputedStyle(b);
    // แท็บมี <p>: เว็บบอกด้วยเส้นใต้ 2px / แท็บย่อยไม่มี <p>: เว็บบอกด้วยสีพื้นปุ่ม
    const on = b.querySelector(':scope > p') ? parseFloat(cs.borderBottomWidth) > 0 : !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
    if (on && !b.hasAttribute('data-nd-active')) b.setAttribute('data-nd-active', '');
    else if (!on && b.hasAttribute('data-nd-active')) b.removeAttribute('data-nd-active');
  });
  const startTabs = () => setInterval(tagTabs, 300);
  if (document.body) startTabs(); else document.addEventListener('DOMContentLoaded', startTabs, { once: true });

  // ย้ายคอลัมน์ "ทำรายการ" ไปท้ายตาราง: ติด data-nd-n (จำนวนคอลัมน์) + data-nd-a1/a2 (ตำแหน่งคอลัมน์ทำรายการ) ให้ CSS จัดด้วย grid
  const ACT_RE = /^(ทำรายการ|actions?|จัดการ|ดำเนินการ|แก้ไข)$/i;
  const tagActions = () => document.querySelectorAll('#kt_content table[style*="--col-"]:not([style*="--col-qrcode-size"])').forEach((t) => {
    const ths = t.querySelectorAll(':scope > thead > tr:first-child > th');
    const n = ths.length, idx = [];
    ths.forEach((th, i) => { if (ACT_RE.test(th.textContent.replace(/\s+/g, ' ').trim())) idx.push(i); });
    // ย้ายเฉพาะคอลัมน์ที่ยังไม่อยู่ท้าย (สูงสุด 2 คอลัมน์)
    const ok = n >= 3 && idx.length && idx.length <= 2 && idx[idx.length - 1] < n - 1;
    const want = ok ? [String(n), String(idx[0]), idx[1] != null ? String(idx[1]) : ''] : ['', '', ''];
    ['ndN', 'ndA1', 'ndA2'].forEach((k, j) => {
      if (want[j]) { if (t.dataset[k] !== want[j]) t.dataset[k] = want[j]; } else if (k in t.dataset) delete t.dataset[k];
    });
  });
  const startAct = () => { tagActions(); setInterval(tagActions, 400); };
  if (document.body) startAct(); else document.addEventListener('DOMContentLoaded', startAct, { once: true });

  // ตารางบนมือถือแสดงเป็นการ์ด: ติด data-nd-card ที่ตาราง + data-nd-label (ชื่อคอลัมน์) / data-nd-role (main|act) ที่ช่อง
  // ข้ามตารางที่มีดีไซน์การ์ดเฉพาะหน้าอยู่แล้วใน CSS
  const CARD_SKIP = [['group_name'], ['historyDate'], ['orderId'], ['packLimit'], ['role_name'], ['unitPrice'], ['limit'], ['userLimit'], ['_action', 'startDate'], ['keyword', 'detail'], ['mrt_row_select', 'image', 'receipt']];
  const CARD_ACT = /^(ทำรายการ|actions?|จัดการ|ดำเนินการ|แก้ไข|ลบ|edit|delete)$/i;
  const CARD_MAIN = /ชื่อ|name|title|หัวข้อ|รายการ/i;
  const CARD_IDX = /^(#|ลำดับ(ที่)?|no\.?|ที่)$/i;
  const setData = (el, k, v) => { if (v) { if (el.dataset[k] !== v) el.dataset[k] = v; } else if (k in el.dataset) delete el.dataset[k]; };
  const tagCards = () => document.querySelectorAll('#kt_content table[style*="--col-"]').forEach((t) => {
    const st = t.getAttribute('style') || '';
    if (CARD_SKIP.some((keys) => keys.every((k) => st.includes('--col-' + k + '-size')))) { setData(t, 'ndCard', ''); return; }
    const ths = [...t.querySelectorAll(':scope > thead > tr:first-child > th')];
    if (ths.length < 2) { setData(t, 'ndCard', ''); return; }
    const labels = ths.map((th) => ((th.querySelector('.Mui-TableHeadCell-Content-Wrapper') || th).textContent || '').replace(/\s+/g, ' ').trim());
    const rows = [...t.querySelectorAll(':scope > tbody > tr')].filter((tr) => !tr.querySelector(':scope > td[colspan]:not([colspan="1"])'));
    const isAct = labels.map((l, i) => CARD_ACT.test(l) || (!l && rows.length > 0) || (rows.length > 0 && rows.every((tr) => { const td = tr.children[i]; return td && td.querySelector('button, a') && !(td.textContent || '').trim(); })));
    let main = labels.findIndex((l, i) => !isAct[i] && CARD_MAIN.test(l));
    if (main < 0) main = labels.findIndex((l, i) => !isAct[i] && !CARD_IDX.test(l));
    setData(t, 'ndCard', '1');
    rows.forEach((tr) => [...tr.children].forEach((td, i) => {
      setData(td, 'ndLabel', labels[i] || '');
      setData(td, 'ndRole', isAct[i] ? 'act' : i === main ? 'main' : '');
    }));
  });
  const startCards = () => { tagCards(); setInterval(tagCards, 400); };
  if (document.body) startCards(); else document.addEventListener('DOMContentLoaded', startCards, { once: true });

  // แถบโหลดด้านบน: นับคำขอ fetch / XHR ที่ค้างอยู่ แล้วแสดงแถบ
  // แถบอยู่ใน Shadow DOM: สลับคลาสข้างในไม่ทำให้เบราว์เซอร์คำนวณสไตล์ใหม่ทั้งหน้า
  // (ไฟล์ CSS มีกฎ :has() เยอะ เปลี่ยนคลาสที่ <html> ครั้งเดียวกินเวลา ~0.1–0.5 วินาทีบนมือถือ)
  let ndPending = 0, ndBusyT = 0, barIn = null;
  const setBusy = (on) => { if (barIn && barIn.classList.contains('on') !== on) barIn.classList.toggle('on', on); };
  const ndBusy = (d) => {
    ndPending = Math.max(0, ndPending + d);
    clearTimeout(ndBusyT);
    if (ndPending > 0) setBusy(true);
    else ndBusyT = setTimeout(() => { if (!ndPending) setBusy(false); }, 120);
  };
  if (window.fetch && !window.fetch.__nd) {
    const of = window.fetch;
    const nf = function () { ndBusy(1); let p; try { p = of.apply(this, arguments); } catch (e) { ndBusy(-1); throw e; } p.then(() => ndBusy(-1), () => ndBusy(-1)); return p; };
    nf.__nd = 1; window.fetch = nf;
  }
  if (window.XMLHttpRequest && !XMLHttpRequest.prototype.send.__nd) {
    const os = XMLHttpRequest.prototype.send;
    const ns = function () { ndBusy(1); let done = false; this.addEventListener('loadend', () => { if (!done) { done = true; ndBusy(-1); } }); try { return os.apply(this, arguments); } catch (e) { if (!done) { done = true; ndBusy(-1); } throw e; } };
    ns.__nd = 1; XMLHttpRequest.prototype.send = ns;
  }
  const BAR_SHADOW_CSS = '.b{position:absolute;inset:0;opacity:0;transition:opacity .25s ease .1s}' +
    '.b.on{opacity:1;transition-delay:.15s}' +
    '.b::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--nd-primary,#5254a3) 30%,color-mix(in oklch,var(--nd-primary,#5254a3),#fff 35%) 70%,transparent);transform-origin:left;transform:translateX(-100%)}' +
    '.b.on::before{animation:nd-bar 1.1s ease-in-out infinite}' +
    '@keyframes nd-bar{0%{transform:translateX(-100%) scaleX(.3)}50%{transform:translateX(20%) scaleX(.6)}100%{transform:translateX(110%) scaleX(.3)}}';
  const addBar = () => {
    if (document.getElementById('nd-loadbar')) return;
    const h = document.createElement('div'); h.id = 'nd-loadbar';
    h.style.cssText = 'position:fixed;top:0;left:0;right:0;height:3px;z-index:100000;pointer-events:none;overflow:hidden';
    const sr = h.attachShadow({ mode: 'open' });
    sr.innerHTML = '<style>' + BAR_SHADOW_CSS + '</style><div class="b"></div>';
    barIn = sr.lastChild;
    if (ndPending > 0) barIn.classList.add('on');
    document.body.appendChild(h);
  };
  if (document.body) addBar(); else document.addEventListener('DOMContentLoaded', addBar, { once: true });
  setInterval(() => { if (document.body && !document.getElementById('nd-loadbar')) addBar(); }, 2000);

  // ปุ่มกากบาทปิดบนหน้าต่างแบบ bottom sheet (เลือกสินค้า / คูปอง): กดแล้วจำลองการแตะพื้นหลัง ให้ MUI ปิดหน้าต่างเอง
  const SHEET_SEL = '.MuiDialog-paper:has(> .MuiDialogContent-root > .d-block.mx-auto > .d-flex.align-items-end > img), .MuiDialog-paper:has(> .MuiBox-root > div > form input[type=text]):has(.MuiSelect-root)';
  const closeSheet = (paper) => {
    const c = paper.closest('.MuiDialog-container');
    if (c) { c.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    setTimeout(() => { if (paper.isConnected) paper.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }, 150);
  };
  const syncSheetX = () => {
    let list; try { list = document.querySelectorAll(SHEET_SEL); } catch (e) { return; }
    list.forEach((p) => {
      if (p.querySelector(':scope > .nd-x')) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'nd-x'; b.setAttribute('aria-label', 'ปิด');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); closeSheet(p); });
      p.appendChild(b);
    });
  };
  const startSheetX = () => setInterval(syncSheetX, 400);
  if (document.body) startSheetX(); else document.addEventListener('DOMContentLoaded', startSheetX, { once: true });

  // ตะกร้าสินค้าบน navbar มือถือ: ปุ่ม #nd-cart ข้างธงภาษา แสดงจำนวนจากตะกร้าลอยของเว็บ กดแล้วกดตะกร้าเดิมแทน (CSS ซ่อนตะกร้าลอยเมื่อ html[data-nd-cart])
  const cartOrig = () => { const im = document.querySelector('#kt_content img[alt="Shopping Cart"]'); return im && im.parentElement && im.parentElement.parentElement; };
  const syncCart = () => {
    const orig = cartOrig();
    const dd = document.querySelector('#kt_header_mobile .dropdown');
    const grp = dd && dd.parentElement;
    let btn = document.getElementById('nd-cart');
    if (!orig || !grp) {
      if (btn) btn.remove();
      if (document.documentElement.hasAttribute('data-nd-cart')) document.documentElement.removeAttribute('data-nd-cart');
      return;
    }
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'nd-cart'; btn.setAttribute('aria-label', 'ตะกร้าสินค้า');
      btn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7 7V6a5 5 0 0 1 10 0v1h2.2a1 1 0 0 1 1 .92l1 12A2 2 0 0 1 19.2 22H4.8a2 2 0 0 1-2-2.08l1-12A1 1 0 0 1 4.8 7zm2 0h6V6a3 3 0 0 0-6 0zm-1 4.2a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2zm8 0a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z"/></svg><span class="nd-cart-n"></span>';
      btn.addEventListener('click', (e) => { e.preventDefault(); const o = cartOrig(); if (o) o.click(); });
    }
    if (grp.firstElementChild !== btn) grp.insertBefore(btn, grp.firstElementChild);
    const f = orig.firstElementChild;
    const count = f && !f.querySelector('img') ? f.textContent.trim() : '';
    const n = btn.lastElementChild;
    if (n.textContent !== count) n.textContent = count;
    if (!document.documentElement.hasAttribute('data-nd-cart')) document.documentElement.setAttribute('data-nd-cart', '');
  };
  const startCart = () => { syncCart(); setInterval(syncCart, 500); };
  if (document.body) startCart(); else document.addEventListener('DOMContentLoaded', startCart, { once: true });

  // ให้ไฟล์ดีไซน์อยู่ท้ายสุดเสมอ (เว็บอาจเพิ่ม <style> ทีหลัง)
  const keepLast = () => {
    const l = document.getElementById('nd-newdesign'), b = document.getElementById('nd-brand');
    if (l && document.head && l.parentNode !== document.head) document.head.appendChild(l);
    if (l && document.head && l !== document.head.lastElementChild && l.nextElementSibling !== b) {
      document.head.appendChild(l); if (b) document.head.appendChild(b);
    }
  };
  new MutationObserver(keepLast).observe(document.documentElement, { childList: true, subtree: true });
})();
