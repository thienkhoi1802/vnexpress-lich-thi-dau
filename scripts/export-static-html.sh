#!/usr/bin/env bash
# Xuất HTML tĩnh (không JS, không API) cho bên cắt frontend.
# Cần server local: PORT=3001 npm start. Chạy: bash scripts/export-static-html.sh
set -euo pipefail
BASE=${BASE:-http://localhost:3001}
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/html-frontend"
S=htmlx
ab() { agent-browser --session "$S" "$@"; }
CAPTURE='(()=>{const d=document.documentElement.cloneNode(true);
d.querySelectorAll("script,noscript,link[rel=modulepreload],link[as=script],[data-vs-ui],link[href*=dev-specs],#dev-preview-btn,[data-dev-preview]").forEach(e=>e.remove());
return "<!DOCTYPE html>\n"+d.outerHTML;})()'
# open + chờ dữ liệu; $3 = JS chạy thêm để mở trạng thái
shot() {
  local dev=$1 name=$2 url=$3 act=${4:-}
  ab open "$BASE$url" >/dev/null
  ab wait 5000 >/dev/null
  if [ -n "$act" ]; then ab eval "$act" >/dev/null; ab wait 1200 >/dev/null; fi
  ab eval "$CAPTURE" | node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>process.stdout.write(JSON.parse(s)))' > "$OUT/$dev/$name.html"
  echo "$dev/$name.html"
}
click() { echo "(()=>{const e=document.querySelector('$1');(e?.querySelector('button,a')||e)?.click();return !!e})()"; }

TEAM=${TEAM:-/doi-bong/ac-milan-489}
LEAGUE=${LEAGUE:-/giai-dau/ngoai-hang-anh}
CUP=${CUP:-/giai-dau/champions-league}

for dev in desktop mobile; do
  mkdir -p "$OUT/$dev"
  if [ $dev = desktop ]; then ab set viewport 1440 900 >/dev/null; else ab set viewport 375 812 >/dev/null; fi
  shot $dev lich-thi-dau            /lich-thi-dau
  shot $dev ket-qua                 /ket-qua
  shot $dev live                    /live
  shot $dev lich-loc-giai           "/lich-thi-dau?league_id=39"
  shot $dev lich-loc-doi            "/lich-thi-dau?team_id=489"
  shot $dev lich-popup-tuy-chon-xem /lich-thi-dau "$(click '[aria-controls=cal-popover]')"
  shot $dev lich-popup-bo-loc       /lich-thi-dau "$(click '[aria-controls=ltd-team-filter]')"
  shot $dev lich-popup-quan-ly-doi  /lich-thi-dau "$(click '[data-action=openFavManager][data-arg=team]')"
  shot $dev lich-popup-tai-khoan    /lich-thi-dau "$(click '[data-auth-account]')"
  shot $dev lich-popup-thong-bao    /lich-thi-dau "$(click '#ltd-notifications-toggle')"
  shot $dev giai-tong-quan          "$LEAGUE"
  shot $dev giai-lich-thi-dau       "$LEAGUE/lich-thi-dau"
  shot $dev giai-lich-popup-bo-loc  "$LEAGUE/lich-thi-dau" "$(click '#fixtures-view-toggle')"
  shot $dev giai-ket-qua            "$LEAGUE/ket-qua"
  shot $dev giai-bang-xep-hang      "$LEAGUE/bang-xep-hang"
  shot $dev giai-popup-chon-giai    "$LEAGUE" "$(click '#league-picker-toggle')"
  shot $dev giai-cup-bang-xep-hang  "$CUP/bang-xep-hang"
  shot $dev doi-tong-quan           "$TEAM"
  shot $dev doi-lich-thi-dau        "$TEAM/lich-thi-dau"
  shot $dev doi-lich-popup-bo-loc   "$TEAM/lich-thi-dau" "$(click '#tm-fixture-filter-toggle')"
  shot $dev doi-ket-qua             "$TEAM/ket-qua"
  shot $dev doi-bang-xep-hang       "$TEAM/bang-xep-hang"
  shot $dev doi-doi-hinh            "$TEAM/doi-hinh"
done
ab close >/dev/null || true
node "$ROOT/scripts/export-static-html-fix.mjs" "$OUT"
