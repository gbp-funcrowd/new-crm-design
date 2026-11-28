// ==UserScript==
// @name         CRM Thailand – New Design (ตัวโหลด)
// @namespace    crm-newdesign
// @version      1.0.0
// @description  โหลดดีไซน์ใหม่ล่าสุดจาก GitHub Pages ทุกครั้งที่เปิดหน้า (ยกเว้น mini POS) ใช้กับ iPhone/Userscripts หรือ Tampermonkey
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
  const CSS_URL = 'https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.css';

  if (/\/shop\/\d+\/mini-pos/.test(location.pathname)) return;
  if (document.getElementById('nd-newdesign')) return;

  const add = () => {
    const head = document.head || document.documentElement;
    const link = document.createElement('link');
    link.id = 'nd-newdesign';
    link.rel = 'stylesheet';
    // เปลี่ยนค่าทุกชั่วโมง กันเบราว์เซอร์จำไฟล์เก่าไว้นาน
    link.href = CSS_URL + '?v=' + Math.floor(Date.now() / 3600000);
    head.appendChild(link);
    if (BRAND) {
      const st = document.createElement('style');
      st.id = 'nd-brand';
      st.textContent = ':root{--nd-brand:' + BRAND + '!important}';
      head.appendChild(st);
    }
  };
  if (document.head) add(); else document.addEventListener('DOMContentLoaded', add, { once: true });

  // ให้ไฟล์ดีไซน์อยู่ท้ายสุดเสมอ (เว็บอาจเพิ่ม <style> ทีหลัง)
  const keepLast = () => {
    const l = document.getElementById('nd-newdesign'), b = document.getElementById('nd-brand');
    if (l && l !== document.head.lastElementChild && l.nextElementSibling !== b) {
      document.head.appendChild(l); if (b) document.head.appendChild(b);
    }
  };
  new MutationObserver(keepLast).observe(document.documentElement, { childList: true, subtree: true });
})();
