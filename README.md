# CRM Thailand – New Design

ดีไซน์ใหม่ (CSS ล้วน) สำหรับ `https://crm-thailand.getcode.dev/shop/*` แก้แค่หน้าตา ลิงก์และการทำงานเหมือนเดิมทุกอย่าง ไม่ครอบหน้า mini POS

| ไฟล์ | ใช้กับ | ลิงก์ |
|---|---|---|
| `crm-newdesign.css` | ไฟล์หลัก (ให้ทีม dev ใส่ในระบบ หรือให้ตัวโหลดดึง) | https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.css |
| `crm-newdesign.user.css` | Stylus บนคอม (Chrome/Edge/Firefox) และ Firefox Android | https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.user.css |
| `crm-newdesign.ios.user.css` | iPhone/iPad ผ่านแอป Userscripts (Safari) | https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.ios.user.css |

## การอัปเดต
- **iPhone (Userscripts):** ไฟล์เป็นตัวโหลด ดึง `crm-newdesign.css` ล่าสุดทุกครั้งที่เปิดหน้า ไม่ต้องทำอะไรเพิ่ม
- **Stylus:** มี `@updateURL` อยู่แล้ว Stylus จะเช็กอัปเดตเอง (ค่าเริ่มต้นวันละครั้ง) หรือกด *Check for updates* ในหน้าจัดการ Stylus

## เปลี่ยนสีหลักของร้าน
- Stylus: กดไอคอนเฟืองของสไตล์ → "สีหลักของร้าน"
- Userscripts: เปิดคอมเมนต์บรรทัด `:root{--nd-brand:...}` ท้ายไฟล์
- ทีม dev: พิมพ์ `:root{--nd-brand:<สีธีมร้าน>}` ต่อท้ายหลังไฟล์หลัก

## สำหรับทีม dev (ให้ลูกค้าทุกคนเห็น)
เพิ่มในส่วน `<head>` ของเว็บ หลัง CSS เดิม และไม่ใส่ในหน้า mini POS

```html
<link rel="stylesheet" href="https://gbp-funcrowd.github.io/new-crm-design/crm-newdesign.css">
<style>:root{--nd-brand: /* สีธีมของร้าน */ #5254a3}</style>
```
