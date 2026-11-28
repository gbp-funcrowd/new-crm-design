// ==UserScript==
// @name         CRM Thailand – New Design (ตัวโหลด)
// @namespace    crm-newdesign
// @version      1.1.0
// @description  โหลดดีไซน์ใหม่ล่าสุดจาก GitHub ทุกครั้งที่เปิดหน้า (อัปเดตถึงเครื่องภายในราว 5 นาที) (ยกเว้น mini POS) ใช้กับ iPhone/Userscripts หรือ Tampermonkey
// @match        https://crm-thailand.getcode.dev/shop/*
// @exclude      https://crm-thailand.getcode.dev/shop/*/mini-pos*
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
