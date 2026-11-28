// ==UserScript==
// @name         CRM Thailand – ถาม AI
// @namespace    crm-newdesign
// @version      1.0.1
// @description  ปุ่ม "ถาม AI" ในหน้าแอดมิน รวบรวมตัวเลข/ตาราง/กราฟในหน้า (ซ่อนข้อมูลส่วนตัว) แล้วเปิด ChatGPT พร้อมคำถาม
// @match        https://crm-thailand.getcode.dev/shop/*
// @match        https://crm-thailand-dev.getcode.dev/shop/*
// @exclude      https://crm-thailand.getcode.dev/shop/*/mini-pos*
// @exclude      https://crm-thailand-dev.getcode.dev/shop/*/mini-pos*
// @homepageURL  https://github.com/gbp-funcrowd/new-crm-design
// @updateURL    https://gbp-funcrowd.github.io/new-crm-design/crm-ask-ai.user.js
// @downloadURL  https://gbp-funcrowd.github.io/new-crm-design/crm-ask-ai.user.js
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';
  if (window.__ndAskAI) return;
  window.__ndAskAI = true;

  const MAX_URL_PROMPT = 6000;   // ยาวกว่านี้จะคัดลอกแล้วให้วางเอง
  const MAX_ROWS = 60;
  const PII_HEADER = /ชื่อ|นามสกุล|เบอร์|โทร|อีเมล|e-?mail|ที่อยู่|line|ไลน์|phone|name|contact|ติดต่อ|address|ลูกค้า|สมาชิก/i;

  const PRESETS = [
    ['สรุปภาพรวม', 'สรุปภาพรวมข้อมูลในหน้านี้ให้เข้าใจง่าย บอกตัวเลขสำคัญ 3-5 ข้อ'],
    ['หาแนวโน้ม/จุดผิดปกติ', 'วิเคราะห์แนวโน้ม ช่วงที่ขึ้นหรือลงผิดปกติ และสาเหตุที่เป็นไปได้'],
    ['แนะนำแคมเปญ', 'จากข้อมูลนี้ แนะนำโปรโมชันหรือแคมเปญ CRM ที่ควรทำต่อ 3 ข้อ พร้อมเหตุผลและวิธีวัดผล'],
    ['ลูกค้าที่ควรดูแล', 'ระบุกลุ่มลูกค้าที่ควรดูแลเป็นพิเศษหรือมีโอกาสหายไป และวิธีดึงกลับ'],
  ];

  /* ---------- เก็บข้อมูลจากหน้า ---------- */
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  function maskText(s) {
    return s
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[อีเมล]')
      .replace(/(\+?66|0)\d[\d\s-]{7,10}\d/g, '[เบอร์โทร]')
      .replace(/U[0-9a-f]{32}/gi, '[LINE ID]');
  }

  function pageTitle() {
    const el = document.querySelector('#kt_content .card-label, #kt_content h1, #kt_content h2, #kt_content h3');
    return clean(el && el.textContent) || document.title;
  }

  function tables(mask) {
    const out = [];
    document.querySelectorAll('#kt_content table').forEach((t, ti) => {
      const heads = [...t.querySelectorAll('thead th')].map((th) => clean(th.textContent));
      const piiCols = new Set(heads.map((h, i) => (mask && PII_HEADER.test(h) ? i : -1)).filter((i) => i >= 0));
      const rows = [...t.querySelectorAll('tbody tr')].slice(0, MAX_ROWS).map((tr) =>
        [...tr.children].map((td, i) => {
          let v = clean(td.textContent);
          if (piiCols.has(i)) v = v ? '•••' : '';
          return mask ? maskText(v) : v;
        })
      ).filter((r) => r.some(Boolean) && !/no records/i.test(r.join('')));
      if (!rows.length) return;
      out.push(`ตาราง ${ti + 1}\n${heads.join(' | ')}\n${rows.map((r) => r.join(' | ')).join('\n')}`);
    });
    return out;
  }

  function charts() {
    const out = [];
    const inst = (window.Apex && window.Apex._chartInstances) || [];
    inst.forEach((c, i) => {
      try {
        const w = c.chart.w;
        const cats = w.globals.categoryLabels.length ? w.globals.categoryLabels : w.globals.labels;
        const series = w.config.series;
        const name = clean(w.config.title && w.config.title.text) ||
          clean(c.chart.el.closest('.card, [class*="sc-"]')?.querySelector('h1,h2,h3,h4,h5,.card-label')?.textContent) || `กราฟ ${i + 1}`;
        let txt = `${name}\n`;
        if (typeof series[0] === 'number') {
          txt += series.map((v, k) => `${cats[k] ?? k}: ${v}`).join('\n');
        } else {
          series.forEach((s) => {
            const pts = (s.data || []).map((d, k) => {
              const x = d && typeof d === 'object' ? (d.x ?? cats[k]) : cats[k];
              const y = d && typeof d === 'object' ? d.y : d;
              return `${x ?? k}: ${y}`;
            }).filter((p) => !/: (0|null|undefined)$/.test(p));
            txt += `${s.name || 'ข้อมูล'} (${pts.length} จุดที่ไม่เป็นศูนย์)\n${pts.slice(-60).join(', ')}\n`;
          });
        }
        out.push(txt.trim());
      } catch (e) { /* ข้ามกราฟที่อ่านไม่ได้ */ }
    });
    return out;
  }

  function looseText(mask) {
    // ข้อความในการ์ดที่ไม่ใช่ตาราง (เช่น กล่องตัวเลขสรุป)
    const root = document.querySelector('#kt_content');
    if (!root) return '';
    const clone = root.cloneNode(true);
    clone.querySelectorAll('table, svg, script, style, button, select, input, textarea, .apexcharts-canvas, a[href^="https://line.me"], #nd-askai').forEach((n) => n.remove());
    let t = clean(clone.innerText || clone.textContent).slice(0, 2500);
    return mask ? maskText(t) : t;
  }

  function collect(mask) {
    const parts = [`หน้า: ${pageTitle()}`, `ร้าน: ${clean(document.querySelector('#kt_header_mobile, #kt_header')?.textContent).slice(0, 60)}`];
    const ch = charts();
    const tb = tables(mask);
    if (ch.length) parts.push('— ข้อมูลกราฟ —\n' + ch.join('\n\n'));
    if (tb.length) parts.push('— ข้อมูลตาราง —\n' + tb.join('\n\n'));
    const lt = looseText(mask);
    if (lt) parts.push('— ข้อความในหน้า —\n' + lt);
    return parts.join('\n\n');
  }

  /* ---------- UI ---------- */
  const css = `
  #nd-askai-btn{position:fixed;left:16px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:1000;display:flex;align-items:center;gap:6px;padding:10px 16px;border:0;border-radius:999px;background:var(--nd-grad,linear-gradient(135deg,#5254a3,#7b5fc4));color:#fff;font:600 14px "Bai Jamjuree","Sarabun",sans-serif;box-shadow:0 10px 24px -10px rgba(40,40,90,.6);cursor:pointer}
  #nd-askai-btn svg{width:18px;height:18px}
  #nd-askai{position:fixed;inset:0;z-index:1001;display:none;font-family:"Bai Jamjuree","Sarabun",sans-serif}
  #nd-askai.on{display:block}
  #nd-askai .bg{position:absolute;inset:0;background:rgba(20,20,40,.45)}
  #nd-askai .sheet{position:absolute;left:0;right:0;bottom:0;max-height:88vh;overflow:auto;background:#fff;border-radius:24px 24px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px -10px rgba(0,0,0,.3)}
  @media (min-width:720px){#nd-askai .sheet{left:50%;right:auto;bottom:50%;transform:translate(-50%,50%);width:560px;border-radius:24px}}
  #nd-askai h3{margin:0 0 4px;font-size:19px;font-weight:700;color:var(--nd-text,#23243a)}
  #nd-askai p.sub{margin:0 0 14px;font-size:13px;color:var(--nd-muted,#6b6f93)}
  #nd-askai .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
  #nd-askai .chips button{border:1.5px solid var(--nd-line-2,#d9d9ee);background:#fff;color:var(--nd-text,#23243a);border-radius:999px;padding:8px 14px;font:600 13.5px inherit;cursor:pointer}
  #nd-askai .chips button.on{border-color:var(--nd-primary,#5254a3);background:var(--nd-tint,#f3f3fb);color:var(--nd-primary,#5254a3)}
  #nd-askai textarea{width:100%;min-height:84px;box-sizing:border-box;border:1.5px solid var(--nd-line-2,#d9d9ee);border-radius:14px;padding:12px;font:15px inherit;resize:vertical}
  #nd-askai label.mask{display:flex;align-items:center;gap:8px;margin:10px 0 4px;font-size:13.5px;color:var(--nd-text,#23243a)}
  #nd-askai label.mask input{accent-color:var(--nd-primary,#5254a3);width:18px;height:18px}
  #nd-askai details{margin:8px 0 14px;font-size:12.5px;color:var(--nd-muted,#6b6f93)}
  #nd-askai details pre{white-space:pre-wrap;max-height:180px;overflow:auto;background:var(--nd-tint,#f3f3fb);border-radius:12px;padding:10px;margin:6px 0 0;font:12px/1.5 ui-monospace,monospace}
  #nd-askai .row{display:flex;gap:8px}
  #nd-askai .row button{flex:1;min-height:48px;border-radius:14px;border:0;font:600 15px inherit;cursor:pointer}
  #nd-askai .go{background:var(--nd-grad,linear-gradient(135deg,#5254a3,#7b5fc4));color:#fff}
  #nd-askai .copy{background:var(--nd-tint-2,#e9e9f7);color:var(--nd-text,#23243a);flex:0 0 34%!important}
  #nd-askai .note{margin:10px 0 0;font-size:12px;color:var(--nd-muted,#6b6f93);text-align:center}`;

  function mount() {
    if (document.getElementById('nd-askai-btn')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    const btn = document.createElement('button');
    btn.id = 'nd-askai-btn'; btn.type = 'button';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>ถาม AI';
    document.body.appendChild(btn);

    const box = document.createElement('div');
    box.id = 'nd-askai';
    box.innerHTML = `<div class="bg"></div><div class="sheet" role="dialog" aria-label="ถาม AI">
      <h3>ถาม AI เกี่ยวกับหน้านี้</h3>
      <p class="sub">รวบรวมตัวเลข ตาราง และกราฟที่เห็นในหน้า แล้วเปิด ChatGPT พร้อมคำถาม (ใช้ฟรี)</p>
      <div class="chips">${PRESETS.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join('')}</div>
      <textarea placeholder="หรือพิมพ์คำถามเอง เช่น เดือนไหนยอดแลกคะแนนดีที่สุด เพราะอะไร"></textarea>
      <label class="mask"><input type="checkbox" checked> ซ่อนข้อมูลส่วนตัว (ชื่อ เบอร์โทร อีเมล) ก่อนส่ง</label>
      <details><summary>ดูข้อมูลที่จะส่ง</summary><pre></pre></details>
      <div class="row"><button type="button" class="copy">คัดลอก</button><button type="button" class="go">เปิด ChatGPT</button></div>
      <p class="note"></p></div>`;
    document.body.appendChild(box);

    const ta = box.querySelector('textarea'), mask = box.querySelector('.mask input'), pre = box.querySelector('pre'), note = box.querySelector('.note');
    const refresh = () => { pre.textContent = collect(mask.checked); };
    const prompt = () => {
      const q = ta.value.trim() || PRESETS[0][1];
      return `คุณเป็นผู้เชี่ยวชาญ CRM และการตลาดของร้านค้าในไทย ตอบเป็นภาษาไทย กระชับ เป็นข้อ ๆ\n\nคำถาม: ${q}\n\nข้อมูลจากระบบ CRM (หน้า ${pageTitle()}):\n${collect(mask.checked)}`;
    };
    const copy = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); const ok = document.execCommand('copy'); x.remove(); return ok; } };

    btn.onclick = () => { box.classList.add('on'); note.textContent = ''; refresh(); };
    box.querySelector('.bg').onclick = () => box.classList.remove('on');
    mask.onchange = refresh;
    box.querySelectorAll('.chips button').forEach((b) => b.onclick = () => {
      box.querySelectorAll('.chips button').forEach((x) => x.classList.toggle('on', x === b));
      ta.value = PRESETS[+b.dataset.i][1];
    });
    box.querySelector('.copy').onclick = async () => { note.textContent = (await copy(prompt())) ? 'คัดลอกแล้ว นำไปวางใน AI ตัวไหนก็ได้' : 'คัดลอกไม่สำเร็จ'; };
    box.querySelector('.go').onclick = async () => {
      const p = prompt();
      if (p.length <= MAX_URL_PROMPT) {
        window.open('https://chatgpt.com/?q=' + encodeURIComponent(p), '_blank', 'noopener');
        note.textContent = 'เปิด ChatGPT ในแท็บใหม่แล้ว';
      } else {
        await copy(p);
        window.open('https://chatgpt.com/', '_blank', 'noopener');
        note.textContent = 'ข้อมูลยาวเกินลิงก์ คัดลอกไว้แล้ว ให้กดวางในช่องแชตของ ChatGPT';
      }
    };
  }

  // แสดงปุ่มเฉพาะหน้าแอดมิน (SPA เปลี่ยนหน้าโดยไม่โหลดใหม่)
  function sync() {
    const isAdmin = /\/shop\/\d+\/(admin|booking-management|booking2)/.test(location.pathname);
    if (isAdmin) mount();
    const b = document.getElementById('nd-askai-btn');
    if (b) b.style.display = isAdmin ? '' : 'none';
  }
  sync();
  ['pushState', 'replaceState'].forEach((m) => { const o = history[m]; history[m] = function () { const r = o.apply(this, arguments); setTimeout(sync, 300); return r; }; });
  window.addEventListener('popstate', () => setTimeout(sync, 300));
})();
