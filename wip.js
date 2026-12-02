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
