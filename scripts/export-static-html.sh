#!/usr/bin/env bash
# Xuất HTML tĩnh (không JS, không API) cho bên cắt frontend.
# Cần server local: PORT=3001 npm start. Chạy: bash scripts/export-static-html.sh
set -euo pipefail
BASE=${BASE:-http://localhost:3001}
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/html-frontend"
S=htmlx
ab() { agent-browser --session "$S" "$@"; }
CAPTURE='(()=>{document.querySelectorAll("input").forEach(i=>i.value&&i.setAttribute("value",i.value));document.querySelectorAll("dialog").forEach(e=>e.matches(":modal")&&e.setAttribute("data-static-modal",""));
const d=document.documentElement.cloneNode(true);
if(d.querySelector("[data-static-modal]")){const l=document.createElement("link");l.rel="stylesheet";l.href="../assets/static-modal.css";d.querySelector("head").append(l);}
d.querySelectorAll("script,noscript,link[rel=modulepreload],link[as=script],[data-vs-ui],#md-demo-sw,link[href*=dev-specs],#dev-preview-btn,[data-dev-preview]").forEach(e=>e.remove());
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
# Chuỗi thao tác: mỗi bước cách 800ms. Bước "text:<chữ>" bấm nút có đúng chữ; "type:<sel>|<chữ>" gõ vào ô.
steps() { local js="(async()=>{const w=t=>new Promise(r=>setTimeout(r,t));const q=s=>document.querySelector(s);"
  for st in "$@"; do
    case $st in
      text:*) js+="[...document.querySelectorAll('button,a')].find(b=>b.offsetParent&&b.textContent.trim()==='${st#text:}')?.click();";;
      type:*) local sel=${st#type:}; js+="{const i=q('${sel%%|*}');i.focus();i.value='${sel#*|}';i.dispatchEvent(new Event('input',{bubbles:true}));}";;
      *) js+="{const e=q('$st');(e?.querySelector('button,a')||e)?.click();}";;
    esac; js+="await w(800);"; done
  echo "$js return 1})()"; }
MATCH=${MATCH:-/tran-dau/newcastle-vs-man-city-1557495}

TEAM=${TEAM:-/doi-bong/ac-milan-489}
LEAGUE=${LEAGUE:-/giai-dau/ngoai-hang-anh}
CUP=${CUP:-/giai-dau/champions-league}

for dev in desktop mobile; do
 if [ -z "${ONLY_MORE:-}" ]; then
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
 fi
  # Bộ lọc mở rộng
  shot $dev lich-popup-tuy-chon-xem-tuan /lich-thi-dau "$(steps '[aria-controls=cal-popover]' '[data-action=setCalTab][data-arg=week]')"
  shot $dev lich-popup-tuy-chon-xem-vong /lich-thi-dau "$(steps '[aria-controls=cal-popover]' '[data-action=setCalTab][data-arg=round]')"
  shot $dev lich-xem-theo-tuan           /lich-thi-dau "$(steps '[aria-controls=cal-popover]' '[data-action=setCalTab][data-arg=week]' '#cal-popover [data-action=pickCalWeek]:not([disabled])' 'text:Áp dụng' 'text:Xem')"
  shot $dev lich-xem-theo-vong           /lich-thi-dau "$(steps '[aria-controls=cal-popover]' '[data-action=setCalTab][data-arg=round]' '#cal-popover [data-action=pickCalRound]' 'text:Áp dụng' 'text:Xem')"
  shot $dev lich-live-bat                /lich-thi-dau "$(steps '#ltd-live-filter')"
  shot $dev lich-popup-bo-loc-tim-kiem   /lich-thi-dau "$(steps '[aria-controls=ltd-team-filter]' 'type:#ltd-team-filter-search input, input#ltd-team-filter-search|man')"
  shot $dev ket-qua-popup-tuy-chon-xem   /ket-qua "$(steps '[aria-controls=cal-popover]')"
  shot $dev giai-ket-qua-popup-bo-loc    "$LEAGUE/ket-qua" "$(steps '#results-view-toggle')"
  shot $dev doi-ket-qua-popup-bo-loc     "$TEAM/ket-qua" "$(steps '#tm-results-filter-toggle')"
  # Chi tiết trận: 4 trạng thái demo, mỗi tab một file
  for k in upcoming live finished off; do
    ab open "$BASE$MATCH?demo-state=$k" >/dev/null; ab wait 5000 >/dev/null
    for t in $(ab eval '[...document.querySelectorAll(".vne-md-tabs-bar a:not([hidden])")].map(a=>a.id.replace("md-tab-btn-","")).join(" ")' | tr -d '"'); do
      shot $dev "tran-$k-$t" "$MATCH?demo-state=$k" "$(steps "#md-tab-btn-$t")"
    done
  done
  shot $dev tran-upcoming-popup-them-vao-lich "$MATCH?demo-state=upcoming" "$(steps '#md-calendar-open')"
done
ab close >/dev/null || true
node "$ROOT/scripts/export-static-html-fix.mjs" "$OUT"
node "$ROOT/scripts/export-static-html-index.mjs" "$OUT"
