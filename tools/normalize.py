#!/usr/bin/env python3
"""ปรับค่าช่องไฟ/ขนาดฟอนต์ใน crm-newdesign.css ให้อยู่บนสเกลเดียวกันทั้งไฟล์

- font-size (px) -> var(--nd-fs-*) ตามสเกล 11/12/13/14/16/18/20/24
- padding / margin / gap (px) -> ปัดเป็นตาราง 4px (0-2px คงไว้สำหรับเส้นบาง ๆ)

แก้เฉพาะภายในบล็อกประกาศ {...} ไม่แตะ selector เช่น [style*="padding: 10px"]
รันซ้ำได้ (idempotent):  python3 tools/normalize.py crm-newdesign.css
"""
import re
import sys

FS = [  # (สูงสุดที่ปัดเข้า, ชื่อตัวแปร)
    (11, '2xs'), (12.5, 'xs'), (13.5, 'sm'), (14.5, 'base'),
    (16.5, 'md'), (18, 'lg'), (21, 'xl'), (24, '2xl'),
]


def fs_var(px):
    if px > 24 or px <= 0:
        return None
    for top, name in FS:
        if px <= top:
            return f'var(--nd-fs-{name})'
    return None


def grid4(px):
    if px <= 2:
        return px
    return int((px + 2) // 4 * 4)  # ปัดครึ่งขึ้น: 6->8, 10->12, 14->16


NUM = re.compile(r'(?<![\w.-])(-?)(\d+(?:\.\d+)?)px\b')


def fix_space(value):
    def rep(m):
        sign, n = m.group(1), float(m.group(2))
        g = grid4(n)
        return f'{sign}{g:g}px'
    return NUM.sub(rep, value)


DECL = re.compile(
    r'(?P<prop>(?<![\w-])(?:font-size|padding(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?'
    r'|margin(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|gap|row-gap|column-gap))'
    r'(?P<sep>\s*:\s*)(?P<val>[^;{}!]+)')


def fix_block(body):
    def rep(m):
        prop, val = m.group('prop'), m.group('val')
        if prop == 'font-size':
            mm = re.fullmatch(r'\s*(\d+(?:\.\d+)?)px(\s*)', val)
            if mm:
                v = fs_var(float(mm.group(1)))
                if v:
                    return f'{prop}{m.group("sep")}{v}{mm.group(2)}'
            return m.group(0)
        if 'calc(' in val or 'var(' in val and 'px' not in val:
            # ค่าที่คำนวณจาก gutter ฯลฯ คงไว้ แต่ยังปัดตัวเลข px ล้วนในนั้น
            pass
        return f'{prop}{m.group("sep")}{fix_space(val)}'
    return DECL.sub(rep, body)


def main(path):
    src = open(path, encoding='utf-8').read()
    out = re.sub(r'\{([^{}]*)\}', lambda m: '{' + fix_block(m.group(1)) + '}', src)
    open(path, 'w', encoding='utf-8').write(out)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'crm-newdesign.css')
