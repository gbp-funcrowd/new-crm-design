#!/bin/sh
# ปรับ crm-newdesign.css ให้ใช้สเกลฟอนต์/ช่องไฟเดียวกัน (รันซ้ำได้)
python3 "$(dirname "$0")/normalize.py" "${1:-crm-newdesign.css}"
