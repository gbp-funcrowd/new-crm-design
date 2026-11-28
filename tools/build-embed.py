#!/usr/bin/env python3
"""สร้างโค้ดฝังสำหรับทีม dev (ไม่ต้องใช้ Stylus / Userscripts)
  embed/crm-newdesign.embed.html  = <style> + <script> พร้อมวางใน <head>
  embed/crm-newdesign.css         = CSS อย่างเดียว (สำเนาของ crm-newdesign.css)
  embed/crm-newdesign.web.js      = สคริปต์อย่างเดียว (ไม่มี header userscript ไม่ดึง CSS จาก GitHub)
ใช้: python3 tools/build-embed.py   (รันจากโฟลเดอร์หลักของ repo หลังอัปเดต CSS/JS ทุกครั้ง)"""
import os, re

css = open('crm-newdesign.css', encoding='utf-8').read()
js = open('crm-newdesign.user.js', encoding='utf-8').read()
assert len(css) > 400_000, f'crm-newdesign.css สั้นผิดปกติ ({len(css)} bytes)'
ver = re.findall(r'\((\d+\.\d+\.\d+)\) =====', css)
ver = max(ver, key=lambda v: tuple(map(int, v.split('.')))) if ver else '?'
jsver = re.search(r'@version\s+(\S+)', js).group(1)

# 1) ตัด header ของ userscript
body = js[js.index('==/UserScript==') + len('==/UserScript=='):].lstrip('\n')
# 2) ตัดส่วนดึง CSS จาก GitHub (ตั้งแต่ BRAND ถึงก่อนแถบเมนูลัด) เพราะ CSS ฝังอยู่ใน <style> แล้ว
a = body.index("  // เปลี่ยนสีหลักของร้าน")
b = body.index("  // ===== แถบเมนูลัดด้านล่าง")
loader = body[a:b]
assert 'fetch(CSS_URL' in loader and 'raw.githubusercontent' in loader
head, rest = body[:a], body[b:]
assert head.strip() == "(function () {\n  'use strict';".strip(), head
assert rest.rstrip().endswith('})();')
features = rest.rstrip()[:-len('})();')].rstrip('\n')
assert 'raw.githubusercontent' not in features and 'GM_' not in features
features = '\n'.join(('  ' + l) if l.strip() else l for l in features.split('\n'))

web_js = f"""/* CRM Thailand – New Design: สคริปต์เสริม (loader {jsver}, CSS {ver})
   ใช้คู่กับ <style id="nd-newdesign"> ที่ฝังไว้ใน <head> (ไม่ดึงไฟล์จากภายนอก)
   - เปิดดีไซน์เฉพาะ /shop/... และปิดในหน้า mini POS (/shop/<id>/mini-pos) อัตโนมัติ
   - เพิ่มฟีเจอร์ที่ทำด้วย CSS อย่างเดียวไม่ได้: แถบเมนูลัดหน้าสถิติ, ปุ่มย่อภาพปก, ปุ่มย้อนกลับ,
     ปักหมุดเมนู, ตารางเป็นการ์ดบนมือถือ, แถบโหลดด้านบน ฯลฯ
   สร้างจาก crm-newdesign.user.js ด้วย tools/build-embed.py ห้ามแก้ไฟล์นี้ตรง ๆ */
(function () {{
  'use strict';
  if (window.__ndWeb) return;
  window.__ndWeb = 1;

  // เปิด/ปิด <style id="nd-newdesign"> ตามหน้า (ยกเว้น mini POS และหน้านอก /shop/)
  const ndOk = () => /^\\/shop\\/(?!\\d+\\/mini-pos)/.test(location.pathname);
  const ndSync = () => {{
    const s = document.getElementById('nd-newdesign');
    const m = ndOk() ? 'all' : 'not all';
    if (s && s.media !== m) s.media = m;
  }};
  ndSync();
  setInterval(ndSync, 300);
  addEventListener('popstate', ndSync);

  const init = () => {{
{features}
  }};

  if (ndOk()) init();
  else {{ const t = setInterval(() => {{ if (ndOk()) {{ clearInterval(t); init(); }} }}, 300); }}
}})();
"""
assert '</script' not in web_js.lower() and '</style' not in css.lower()

embed = f"""<!-- ==========================================================================
     CRM Thailand – New Design (CSS {ver} / JS {jsver})
     วางทั้งก้อนนี้ไว้ท้าย <head> ของ index.html (หลัง CSS เดิมของเว็บทั้งหมด)
     เปลี่ยนสีหลัก: แก้ค่า --nd-brand ในบรรทัด :root ด้านล่าง (สีอื่นคำนวณจากสีนี้อัตโนมัติ)
     หรือตั้งต่อร้านด้วย JS: document.documentElement.style.setProperty('--nd-brand', '#rrggbb')
     ========================================================================== -->
<style id="nd-newdesign">
{css.rstrip()}
</style>
<script>
{web_js.rstrip()}
</script>
"""
os.makedirs('embed', exist_ok=True)
open('embed/crm-newdesign.css', 'w', encoding='utf-8').write(css)
open('embed/crm-newdesign.web.js', 'w', encoding='utf-8').write(web_js)
open('embed/crm-newdesign.embed.html', 'w', encoding='utf-8').write(embed)
open('crm-newdesign.web.js', 'w', encoding='utf-8').write(web_js)  # เสิร์ฟผ่าน GitHub Pages
PAGES = 'https://gbp-funcrowd.github.io/new-crm-design/'
link = f'''<!-- CRM Thailand – New Design: แบบลิงก์ (อัปเดตตามไฟล์บน GitHub อัตโนมัติ, แคช ~10 นาที)
     วางไว้ท้าย <head> ของ index.html หลัง CSS เดิมของเว็บทั้งหมด -->
<link rel="stylesheet" id="nd-newdesign" href="{PAGES}crm-newdesign.css">
<script src="{PAGES}crm-newdesign.web.js"></script>
<!-- (ไม่บังคับ) สีหลักของร้าน: ใส่สีธีมของแต่ละร้านแทน #5254a3 -->
<style id="nd-brand">:root{{--nd-brand:#5254a3}}</style>
'''
open('embed/crm-newdesign.link.html', 'w', encoding='utf-8').write(link)
print(f'CSS {ver} ({len(css):,} bytes)  JS {jsver}  -> embed/crm-newdesign.embed.html ({len(embed.encode()):,} bytes), embed/crm-newdesign.web.js ({len(web_js.encode()):,} bytes)')
