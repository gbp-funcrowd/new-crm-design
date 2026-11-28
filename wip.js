  // ตารางบนมือถือแสดงเป็นการ์ด: ติด data-nd-card ที่ตาราง + data-nd-label (ชื่อคอลัมน์) / data-nd-role (main|act) ที่ช่อง
  // ข้ามตารางที่มีดีไซน์การ์ดเฉพาะหน้าอยู่แล้วใน CSS
  const CARD_SKIP = [['group_name'], ['historyDate'], ['orderId'], ['packLimit'], ['role_name'], ['unitPrice'], ['limit'], ['userLimit'], ['qrcode'], ['sentTo'], ['_action', 'startDate'], ['keyword', 'detail'], ['mrt_row_select', 'image', 'receipt']];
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
