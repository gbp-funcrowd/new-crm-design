#!/usr/bin/env python3
"""สร้าง crm-newdesign.user.css (Stylus) จาก crm-newdesign.css
ใช้: python3 tools/build-usercss.py <version> [css] [out]"""
import re, sys
ver = sys.argv[1]
css = open(sys.argv[2] if len(sys.argv) > 2 else 'crm-newdesign.css', encoding='utf-8').read()
out = sys.argv[3] if len(sys.argv) > 3 else 'crm-newdesign.user.css'
imp = re.search(r'^@import [^\n]*\n', css, re.M).group(0)
body = css.replace(imp, '\n', 1).replace('--nd-brand: #5254a3;', '--nd-brand: /*[[brand]]*/;', 1)
assert '/*[[brand]]*/' in body
head = f'''/* ==UserStyle==
@name           CRM Thailand – New Design
@namespace      crm-newdesign
@version        {ver}
@description    ดีไซน์ใหม่ครอบเว็บ CRM (แก้แค่หน้าตา ลิงก์/ฟังก์ชันเดิมใช้ได้ปกติ) เปลี่ยนสีหลักได้ที่ปุ่มตั้งค่าใน Stylus
@homepageURL    https://github.com/gbp-funcrowd/new-crm-design
@updateURL      https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.user.css
@preprocessor   default
@var color brand "สีหลักของร้าน" #5254a3
==/UserStyle== */
{imp}@-moz-document regexp("https://crm-thailand(-dev)?\\\\.getcode\\\\.dev/shop/(?!\\\\d+/mini-pos).*") {{
'''
open(out, 'w', encoding='utf-8').write(head + body.rstrip('\n') + '\n}\n')
