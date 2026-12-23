# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude Code 세션이 지켜야 할 기본 절차를 담는다.

## 배포 절차

이 프로젝트는 배포 경로가 두 갈래로 나뉜다 - **APK는 GitHub Actions가 자동으로**,
**서버(프론트/백엔드)는 `deploy.sh`로 수동으로** 반영해야 한다. 둘을 헷갈리면 "빌드는
됐는데 실제 서비스에는 옛날 버전이 떠 있는" 상태가 된다.

### 1. APK (android_kiosk/**) 변경 시

1. `android_kiosk/**` 아래를 건드리는 커밋을 `main`에 push하면
   `.github/workflows/release-apk.yml`이 자동으로 트리거되어 kiosk/admin/user 3개
   플레이버를 release 빌드하고, GitHub Release(`build-<run_number>`)에 APK를 올린다.
2. **이 워크플로우는 스스로 `main`에 커밋을 다시 push한다** (`frontend/SomangPay{Kiosk,Admin,User}.apk`,
   `frontend/admin.html`의 다운로드 링크 버전, `frontend/version.json` 갱신 - 메시지에
   `[skip ci]`가 붙어 무한 재실행은 안 됨). 즉 push 직후 로컬 `main`은 곧바로 origin보다
   뒤처진다.
3. 그래서 이어서 뭔가 더 커밋하려면 먼저 `git fetch origin main` 후 rebase(또는 pull)해야
   push가 거부되지 않는다. (`git push`가 "fetch first"로 막히면 이 경우다.)
4. `gh run watch <run-id> --exit-status` (또는 `gh run list --workflow=release-apk.yml`)로
   빌드가 **완전히 끝나고 CI의 자체 커밋까지 push된 것**을 확인한 뒤에 로컬로
   `git fetch && git merge --ff-only origin/main`으로 그 커밋을 받아온다.

### 2. 서버(프론트/백엔드) 반영

- `git push`만으로는 실서버(`somangpay.duckdns.org`, Oracle Cloud VPS)에 **아무것도
  반영되지 않는다.** 반드시 `./deploy.sh [all|frontend|backend]`를 수동 실행해야 한다.
  - `frontend`: rsync + nginx 정적 파일 갱신 (빠름, 컨테이너 재시작 없음)
  - `backend`: docker 이미지 재빌드 + 컨테이너 재시작 (느림, 잠깐 다운타임 있음)
  - `all`: 위 둘 다
- **순서 주의**: android_kiosk 변경 후 `deploy.sh frontend`를 CI의 자체 커밋(위 1-2번)이
  push되기 *전에* 돌리면, 관리자 페이지 다운로드 링크가 옛 APK 바이너리를 계속 서빙한다.
  반드시 "push → CI 완료 대기 → CI 커밋 pull → `deploy.sh frontend`" 순서를 지킬 것.
- 운영 서버는 `ubuntu@168.110.113.17`(`somangpay-a1`). Windows PC와 dev 서버 둘 다 `~/.ssh/config`에
  `Host somangpay` 별칭을 등록해 둬서 `ssh somangpay`로 바로 붙는다(키 `~/.ssh/somangpay-new`, 원본은
  dev 서버에도 있음). **Windows Git Bash엔 rsync가 없어** `deploy.sh`가 그대로는 안 돈다 - 2026-10-23엔
  같은 단계를 로컬→서버 전송만 `tar -czf - ... | ssh somangpay 'tar -xzf - -C ...'`로 바꿔 수동 실행했다
  (deploy.sh의 rsync도 `--delete` 없이 덮어쓰기라 결과 동일, 서버 쪽 명령은 원본 그대로).
- `deploy.sh`는 `~/.ssh/somangpay-new`로 실서버에 SSH/rsync하는 스크립트다. 실제
  사용자에게 영향을 주는 프로덕션 액션이므로, 사용자가 명시적으로 배포를 요청한 게 아니라면
  임의로 실행하지 말고 먼저 확인받는다. `main`으로의 `git push`도 마찬가지 - 실제 APK
  릴리스를 만드는 행위이므로 동일하게 취급한다.

### 3. 커밋 위생

- 이 저장소에는 로컬에서 빌드/실행만 해도 더러워지는 추적 대상 파일들이 있다:
  `android_kiosk/.gradle/buildOutputCleanup/buildOutputCleanup.lock`,
  `backend/app/__pycache__/*.pyc` 등. 작업과 무관하면 커밋에 절대 섞지 않는다.
- `git add -A`/`git add .` 대신 관련 파일 경로를 명시해서 스테이징한다. 커밋 전
  `git status --short`로 의도한 파일만 올라갔는지 확인한다.

### 4. 프론트 캐시버스팅 쿼리 (`?v=`) 와 "웹 버전" 표시

- `kiosk.html` / `admin.html` / `user.html` 은 `src/style.css?v=YYYYMMDD_HHMM`,
  `src/<page>.js?v=YYYYMMDD_HHMM` 형태로 정적 에셋을 로드한다. 링크된 에셋을
  고쳤으면 **그 에셋을 로드하는 HTML 의 `?v=` 를 반드시 올려야** 브라우저 / PWA /
  nginx 가 옛 파일을 계속 안 물고 새로 받는다. 안 올리면 "배포는 됐는데 화면은 옛날"
  이 된다.
- `style.css` 는 세 페이지가 공유하지만 `?v=` 는 페이지마다 따로다. 동작이 바뀐
  페이지의 쿼리만 올리면 된다(예: kiosk 전용 CSS 변경이면 `kiosk.html` 만).
- **함정 - 설정 "앱 정보" 카드의 "웹 버전"**: `hydrateKioskWebVersionText` /
  `hydrateAdminWebVersionText` 가 보여주는 값은 `style.css?v=` 가 아니라
  **`<page>.js?v=` 쿼리**를 읽는다. 그래서 CSS 만 고치고 `style.css?v=` 만 올리면,
  기기에서 새 CSS 를 받아도 "웹 버전"은 옛날 값 그대로라 업데이트 반영 여부를
  확인할 수 없다. **CSS-only 변경이어도 `<page>.js?v=` 를 같은 값으로 같이 올려라**
  (kiosk.js/admin.js 코드는 안 건드려도 됨). 그래야 화면의 "웹 버전"이 신뢰할 수
  있는 신호가 된다.
- PWA(디버그 PWA 포함)는 서비스워커(`sw.js`, network-first)가 옛 셸을 붙들고 있을
  수 있다. 기기에서 **설정 → 앱 정보 → ⟳ 새로고침**(`triggerAppVersionRefresh()`)
  또는 PWA 완전 종료 후 재실행으로 강제로 새로 받는다.
- **업데이트 적용 시점**(2026-12-07, `src/version-check.js`): 앱/탭을 다시 켜거나 백그라운드에서 돌아오면
  (visibilitychange·bfcache pageshow, APK WebView도 onPause/onResume으로 발생) 바로 확인해서 바뀌었으면 **조용히
  새로고침**한다(열린 모달이 있으면 배너만 - 인증번호 보러 문자 앱 다녀온 경우 등). "새 버전이 있습니다" 배너는 화면을 보고
  있는 동안 5분 주기 확인에 걸렸을 때만 뜬다. version-check.js도 `?v=`로 로드하니 고치면 네 HTML의 쿼리를 올릴 것.
- **글자 크기**(2026-12-07, `src/text-size.js`, 회원·관리자 앱): 앱바 오른쪽 끝 "가가" 버튼 → 앱바 바로 아래 붙는 창의 가로 슬라이더
  (볼륨 막대처럼, 80~120% 5 단위, 눈금 80/90/100/110/120, 움직이면 바로 적용, 설명 문구 없음 - 사용자 결정), 기기 localStorage
  (`user_text_scale`/`admin_text_scale`, 값은 배율 0.8~1.2). somang-plus/my-cfo는 CSS zoom이지만 여기선 100dvh/vw가 많아 zoom이면
  화면 밖으로 넘쳐서 **루트 font-size 배율 `--text-scale`**로 한다 - html font-size를 새로 정하는 규칙(각 HTML의 인라인 17px,
  style.css 태블릿 clamp)은 반드시 `* var(--text-scale, 1)`을 곱할 것. 창은 px 단위(드래그 중 배율이 바뀌어도 막대 고정).
  관리자 앱은 updateAdminHeader가 액션을 다시 그린 뒤 `mountTextScaleButton()`. 주의: 모달 상자에 `role="dialog"`를 달면 style.css
  `.modal-overlay, [role="dialog"]` 규칙에 걸려 전체 화면 오버레이가 된다.
- **버튼 눌림 피드백**(2026-10-25): 시스템 탭 하이라이트(옛 청록 번쩍임)는 style.css 전역
  버튼 규칙에서 `transparent`로 끄고, 실제 피드백은 instagram-theme.css "눌림(:active) 피드백"
  블록(축소 0.97 + inset box-shadow 덮개)이 세 앱 공통으로 맡는다. 축소는 `transform`이 아니라
  개별 속성 **`scale`**로 준다 - `transform: translateY(-50%)`로 위치 잡은 버튼을 덮어써 튀지
  않게. 덮개는 기본이 글자색(currentColor) 14%라 흰 글자 채운 버튼은 오히려 밝아져 비활성처럼
  보이므로, 채운 버튼 클래스(`.btn-primary` 등)는 별도 규칙으로 검정 덮개. 새 채운 버튼 클래스를
  만들면 그 `:is(...)` 목록에 추가할 것. 버튼 개별 규칙에서 `:active`에 `transform: scale`을
  또 주면 이중 축소된다.

### 5. kiosk 모바일(<=767px) 메뉴 목록 스크롤 레이아웃

- **"최초 세로 로드 시 하단 잘림, 회전하면 정상"의 근본 원인은
  `.kiosk-wrapper { height: 100vh }`**(하드 100vh). 모바일에서 100vh는 주소창
  숨은 "최대" 뷰포트라 첫 렌더 때 실제 보이는 영역보다 커서 wrapper 하단이 화면
  밖으로 나간다. `height: 100dvh` 를 한 줄 더 얹어서 실제 보이는 높이를 쓰게 한다
  (파일 내 다른 `.kiosk-wrapper` 규칙들은 이미 `min-height: 100dvh` 폴백이 있는데
  이 규칙만 빠져 있었다). 비슷한 "회전해야 고쳐짐" 증상은 대부분 뷰포트 단위 문제다.
- 메뉴 리스트 스크롤은 `.kiosk-body` > `.kiosk-menu-section` >
  `#kiosk-menu-content-wrap` > `#kiosk-menu-grid` 를 **전부
  `display:flex; flex-direction:column; flex:1 1 auto; min-height:0` 로만 잇는
  순수 flex 체인**으로 하고, 맨 안쪽 `#kiosk-menu-grid` 에만 `overflow-y:auto`.
  `height:100%` 는 쓰지 말 것 - 부모가 definite 여야 하는데 flex/데이터 로드로
  늦게 정해지면 첫 렌더에서 안 잡힌다. `position:absolute + inset` 으로 래퍼 높이를
  확정하는 방식도 시도했으나, containing block(섹션) 높이가 flex 로 늦게 정해지면
  똑같이 첫 렌더에서 stale 해지는 타이밍 버그가 있어 폐기했다.
- `#kiosk-menu-content-wrap` 인라인 `style="display:block; height:100%"` 는
  모바일 미디어쿼리에서 `height:auto !important` + flex 로 덮어쓴다.
- 섹션 인라인 `overflow:hidden` 은 유지한다 - QR 카메라 오버레이
  (`#kiosk-camera-viewport-container`, `position:absolute; inset:0`)가 스크롤에
  안 딸려가게 하려는 것. 섹션 자체를 스크롤 컨테이너로 바꾸지 말 것.
- 스크롤 컨테이너 `padding-bottom` 은 일부 안드로이드 WebView 에서 `scrollHeight` 에
  안 잡혀 마지막 카드가 잘려 보인다. 아래 여백은 마지막 카드 `margin-bottom` 으로 준다.
- 메뉴 카드 2행 배치(이름 위 / 가격 아래 / 수량 오른쪽)는 `renderKioskProducts` 가
  이름+가격을 `.menu-card-info` 로 감싸고, 데스크톱/태블릿은
  `.menu-grid .menu-card .menu-card-info { display: contents }` 로 래퍼를 없애
  기존 한 줄 배치를 유지한다. 빈 카트 안내는 `.cart-item cart-item--empty` 로
  담긴 항목과 같은 행 크기 + 가운데 정렬.
- **메뉴 없이 카드를 댈 때(2026-12-12)**: "등록되지 않은 카드"가 "메뉴를 선택하세요"보다 먼저다 - 장바구니가 비면 kiosk.js가
  `POST /api/payments/check-card`(결제·QR 소비 없이 카드/QR만 확인, 실패 detail은 /payments/pay와 같음, main.py `_resolve_payer`)를
  먼저 부르고 통과하면 메뉴 안내. 메뉴 안내는 노란 가장자리 글로우 + 빈 줄 "선택된 메뉴가 없습니다."가 3초간 노란 경고 아이콘 + "메뉴를 선택하세요."로
  바뀌었다 스르륵 돌아온다(`flashNoMenuHint`, `.cart-item--empty.is-error`). 기본 메뉴로 되돌리지 않는다(빈 줄이 사라지므로).
  장바구니 행은 `이름 X수량` | 금액(굵게, 오른쪽). 목록은 두 칸 grid(열 방향으로 흐름: 1·2번째 왼쪽, 3·4번째 오른쪽, 사이 0.75em,
  두 건이면 둘 다 왼쪽) - `grid-auto-flow: column`이라 행 수(max(2, ceil(n/2)))를 updateCheckoutSummary가 `grid-template-rows`로 정한다. 오류 문구 서식은 예전 힌트와
  같은 노랑(--accent-amber) + 경고 아이콘.

- **앱바 오른쪽(2026-12-13)**: 평소엔 날짜·시간(`오전 hh:mm:ss`, `#kiosk-header-clock`)만 보이고 NFC/QR 배지(글자는 "NFC"/"QR"만, 켜짐은 색으로)·새로고침·화면 고정·설정·화면 끄기 버튼
  (`#kiosk-header-actions`)은 숨긴다. 앱바를 두 번 탭하면(`pointerup` 350ms 안 두 번 - 안드로이드 WebView 터치는 dblclick이 안 올 수
  있어 직접 잼) `.kiosk-header.show-actions`로 5초 동안 버튼이 보이고, 5초가 지나거나 다시 두 번 탭하면 시간으로 돌아간다. 버튼을 만지면
  5초를 다시 센다(kiosk.js `initKioskHeaderClock`). 시계와 버튼 줄은 `.kiosk-header-right` grid 한 칸에 겹쳐 두고 **visibility만** 바꾼다 -
  display로 바꾸면 둘의 높이가 달라 앱바가 들썩였다. 버튼이 보일 땐 제목 옆에 작게 `v<APK versionName> <kiosk.js ?v>`
  (`#kiosk-header-version`, `hydrateKioskWebVersionText`, 브라우저면 웹 버전만).
- **서버 통신 끊김 = 사용 불가 화면(2026-12-13, `setKioskServerOnline`)**: 실시간 소켓이 끊긴 채 5초, 메뉴 조회/결제/카드 확인 통신 실패,
  `offline` 이벤트면 `body.kiosk-offline` + 메뉴 칸은 "지금은 사용할 수 없습니다."만, 장바구니 비움(기본 메뉴도 안 담음), 카드/QR 태그 무시.
  소켓이 다시 열리거나 메뉴 조회가 성공하면 설정·메뉴를 다시 불러와 원래대로.
- **결제 실패 안내**: 잔액 부족 / 등록되지 않은 카드 / QR 거절(예전·시간 지난 QR, detail에 "QR" → "앱을 실행하여 정보를 갱신해주세요.") / 이용이 안 열린 회원만 따로 안내하고,
  그 밖의 모든 실패(서버 오류·통신 실패·예상 밖 응답)는 TTS "결제에 실패했습니다." + 모달 "결제에 실패했어요" / "잠시 후 다시 시도해 주세요."
  (`showGenericPaymentFailure`).

- **메뉴 순서·설명·최대 주문 수량(2026-12-13)**: `products.sort_order`/`description`/`max_quantity`(NULL = 제한 없음). 관리자 앱 메뉴 관리
  모달(키오스크 상세 "메뉴" 옆 수정)에서 카드 오른쪽 아래 손잡이를 끌어 순서를 바꾸면 `PUT /api/products/order {product_ids}`로 저장 -
  `GET /api/products`가 이 순서로 주므로 키오스크·관리자 목록 모두 같은 순서. 드래그 이동/놓기는 window에서 받는다(카드를 DOM에서 옮기면
  손잡이의 pointer capture가 풀려 pointerup을 놓쳤다). 설명은 키오스크 메뉴명 오른쪽에 작게(`.menu-desc`), 최대 수량에 닿으면 키오스크 +
  버튼 disabled + `updateQty`가 막고, 서버 결제(`_process_nfc_payment_sync`)도 넘으면 400.

### 6. dev 전용 서버 (PWA/HTTPS 테스트용)

로컬 PC를 cloudflare 퀵터널로 노출하던 방식(URL이 `cloudflared` 재시작마다 바뀜, 홈
네트워크 포트포워딩 필요)을 버리고, **운영과 별도의 OCI 인스턴스**로 옮겼다
(2026-09-07).

- 인스턴스: `129.225.168.253`, `ssh -i ~/.ssh/somangpay-dev-oci ubuntu@...`. hostname
  `dev-somangpay`, 리전 `ap-osaka-1`(오사카, AD `UJmr:AP-OSAKA-1-AD-1`) - 인스턴스
  메타데이터로 확인함(2026-09-24). `VM.Standard.A1.Flex`, 2 OCPU/12GB, Ubuntu
  24.04는 운영(`somangpay-a1`)과 동일 조건이나, **리전 자체는 운영과 다르다**(운영은
  `ap-chuncheon-1`) - 예전엔 동일 리전으로 적혀 있었는데 오기였다. OCI Always Free
  A1 한도가 리전별인지 테넌시 홈 리전 기준인지는 이 정정에서 다시 확인 안 했으니,
  "운영과 한도를 같이 채워서 둘 다 무료"라는 이전 설명은 그대로 믿지 말 것.
- 도메인: `dev-somangpay.duckdns.org` - duckdns에만 등록, DDNS 자동갱신 스크립트는
  없다. **이 인스턴스를 재생성해서 IP가 바뀌면 duckdns.org에서 수동으로 IP를 다시
  지정해야 한다.**
- 아키텍처는 운영과 동일하게 **호스트 nginx + docker(db/backend만)** 조합이다 -
  `docker-compose.yml`의 `frontend`/`cloudflared` 서비스는 로컬 개발용이고 이 dev
  서버에서도 운영처럼 안 쓴다. 정적 프론트는 `/var/www/somangpay-dev`에 두고
  `/etc/nginx/sites-available/somangpay-dev`가 `/api`, `/ws`를 `127.0.0.1:8000`(docker
  backend)으로 프록시한다.
- 인증서는 운영과 동일하게 **certbot(snap, `--nginx`, HTTP-01)**로 발급 - dev도 80을
  열어뒀기 때문에 가능. 갱신은 `snap.certbot.renew.timer`가 자동으로 돈다.
- 방화벽(iptables + OCI 보안목록)은 **22/80/443만** 열려 있다. 운영은 8000(백엔드
  직결)도 열려 있는데(아마 설정 실수, 안 고침) dev는 의도적으로 막았다 - 백엔드는
  반드시 nginx `/api/` 프록시를 통해서만 접근 가능.
- `~/somangpay/.env`(dev 서버)의 `ADMIN_PIN`/`ADMIN_SECRET_KEY`/`VAPID_*`는 운영과
  **다른 값**으로 새로 생성해뒀다 - 세션/구독이 운영과 안 섞인다.
- `CHURCH_BANK_NAME`/`CHURCH_ACCOUNT_NUMBER`/`CHURCH_ACCOUNT_HOLDER`는 운영 실계좌
  대신 **더미값**(`테스트은행(dev)` 등)이다 - 테스트 서버 화면에 교회 실계좌가
  노출되지 않게. `docker-compose.yml`의 `${VAR}` 치환은 `.env`에 키가 아예 없으면
  **빈 문자열**로 들어가버려서(코드의 `os.getenv(..., 기본값)` 폴백이 안 먹음)
  반드시 더미값을 명시적으로 채워야 한다 - 비워두면 화면에 계좌 정보가 통째로 안
  보인다.
- `frontend/app-env.js`는 운영과 반대로 `'development'`를 **유지**한다 - DEV
  리본이 계속 보여야 운영과 착각하지 않는다. 반영은 `./deploy-dev.sh
  [all|frontend|backend]`로 (`deploy.sh`와 동일한 인터페이스, 대상 서버/도메인만
  다르고 `deploy_frontend`가 `app-env.js`를 `production`으로 덮어쓰지 않는 점만 다름).
- `android_kiosk/app/build.gradle`의 `devTargetHost` 기본값이 이 도메인을 가리키게
  바꿔뒀다 - 이제 debug APK 빌드 시 `-PdevTargetHost=` 오버라이드 없이 그냥
  `./gradlew assembleKioskDebug` 하면 됨.
- **이 저장소가 dev 인스턴스 자체에 체크아웃돼 있는 경우**(`hostname`이 `dev-somangpay`)엔
  `deploy-dev.sh`가 자기 자신에게 SSH하려다 실패한다(`~/.ssh/somangpay-dev-oci` 키가 이
  머신엔 없음, 스크립트 실행 권한도 없음). 그땐 스크립트의 `deploy_frontend` 원격 명령을
  로컬에서 그대로 돌린다: `sudo rsync -a --delete frontend/ /var/www/somangpay-dev/
  --exclude Dockerfile --exclude nginx.conf --exclude package.json` → chown/chmod →
  `app-env.js`를 `development`로 다시 쓰기(2026-10-15 확인).
- **SQLAlchemy 2.1 함정**(2026-10-15): `requirements.txt`가 `sqlalchemy>=2.0.0`로 상한 없이
  열려 있어서 백엔드 이미지를 새로 빌드하면 2.1.x가 깔리는데, 2.1부터 `postgresql://` URL의
  기본 드라이버가 psycopg2 → psycopg(v3)로 바뀌어 `ModuleNotFoundError: No module named
  'psycopg'`로 기동 실패한다(dev에서 재빌드하다 발견). `<2.1` 상한을 걸어 해결 - 올리려면
  `psycopg[binary]`를 추가하거나 URL을 `postgresql+psycopg2://`로 명시할 것. 운영
  (`deploy.sh backend`)도 이 상한이 들어간 뒤에 재빌드해야 안 죽는다 - 2026-10-22 운영 재빌드에서
  2.0.55로 정상 기동 확인.
- 참고로 이 작업 중 **운영 서버에 인증서 자동 갱신이 아예 안 걸려 있던 것**을
  발견해서 같이 고쳤다(2026-09-06) - `certbot`이 발급 당시엔 있었는데 이후 지워져서
  crontab/systemd timer/바이너리가 전부 없었다. snap certbot 재설치로
  `snap.certbot.renew.timer` 활성화, `certbot renew --dry-run` 성공 확인함
  (기존 인증서/`renewal` 설정은 그대로 이어받아서 재발급 없이 해결).

### 7. 회원 앱(user.html) 홈 - 잔액 카드 두 상태 (2026-10-15, #home-b)

- 홈은 잔액 카드(`#user-card-box`) + 이번 달 요약 + 최근 이용 3건. 충전 대기(PENDING 입금)가
  있으면 별도 카드를 띄우지 않고 **잔액 카드 자체**에 `.has-pending`을 걸어 초록 안내 +
  "충전하기"(위) / 남색 잔액 띠(아래)로 바꾼다(`user.js renderPendingDepositCard`). 홈 탭 초록
  점, QR 결제 화면 안내 한 줄도 같은 함수가 갱신한다.
- 카드 높이는 평소/대기/확인 세 상태 모두 `height: 11.5rem` 고정(사용자 요청 - 상태가 바뀌어도
  아래 목록이 안 밀리게). 대기 카드에 내용을 더 넣으려면 이 높이 안에 들어가는지 먼저 확인.
- 충전 확정은 **회원이 직접 누르는 수동 2단계 유지**가 사용자 결정이다(자동 확정 안 함). 대기
  건이 여러 개면 오래된 것부터 한 건씩.
- 입금 매칭 시 회원 푸시("입금이 확인됐어요")는 `main.py` 입금 등록 처리에 이미 있다 -
  `run_in_threadpool(send_push_to_user, ...)`처럼 함수 참조로 넘기는 호출이라
  `send_push_to_user(`로 grep하면 안 잡힌다.
- **함정**: `style.css`의 전역 button 규칙이 `white-space: nowrap !important`라 버튼 안 긴
  문구는 버튼에서 못 푼다. 안쪽 `<span>`에 `white-space: normal`을 명시해서 줄바꿈시킨다.
- 나머지 탭도 같은 원칙으로 정리(#pages-b): 충전 = 계좌번호 크게 + "계좌번호 복사" 버튼 +
  입금자명 독립 카드 + 한 줄짜리 3단계, QR 결제 = 카드 위에 붙이고 QR을 카드 가로폭에 꽉
  채움 + 아래 "결제 가능 잔액", 충전 대기 안내는 두 줄(안내/행동), 내 정보("마이 프로필"에서
  개명) = 이름+연락처 헤더, 목록 행, 비밀번호 입력칸은 행을 눌러야 펼침. 푸시/앱 버전 행은
  조건이 안 맞으면 JS가 행 단위로 숨기므로 보일 땐 인라인 display를 `""`로 비워야 한다
  (`"block"`이면 flex 행이 깨짐).
- **QR 인식(2026-10-27)**: 키오스크는 갤럭시 탭 A11+ **전면 카메라(고정 초점)**로 QR을 읽는다 - 5~10cm로
  붙이면 초점이 안 맞아 앱 설정으로도 못 고친다. 그래서 kiosk.js `getUserMedia`에 1280x720(ideal)을
  요청해 20~30cm에서도 읽히게 하고(기본 640x480이면 칸이 작아 실패, 1080p는 저가 태블릿 jsQR이 느림),
  회원 앱 QR 카드는 남색으로 어둡게 + QR 70% 폭 + 연회색(#e9e9ec) 바탕(`user.js drawUserQr`, 순백은
  화면 밝기에 번짐). 색 반전 QR은 다른 리더가 못 읽어서 쓰지 않는다. 키오스크 디버그 로그
  "QR 스캐너 구동 완료 (WxH)"에 실제 받은 해상도가 찍힌다.
  인식 엔진(2026-11-16): 안드로이드 내장 `BarcodeDetector`(qr_code 지원 시)를 먼저 쓰고 없으면 jsQR(120ms마다 가운데
  정사각형/전체 프레임 번갈아)로 내려간다 - 디버그 로그 "인식 엔진: …"에 어느 쪽인지 찍힌다. 원본 프레임은 좌우반전이 아니라서
  해석할 때 뒤집지 않는다. 그래도 안 되면 다음 단계는 USB 2D 이미저 스캐너(키보드 입력형, 휴대폰 화면 QR 가능 - 레이저식 바코드
  리더는 화면을 못 읽는다). 태블릿 USB 포트는 NFC 리더가 쓰고 있어 OTG 허브 필요.
  **QR 조준 안내**: 키오스크 케이스(somangpay-hw `~/ws/KioskCase`)는 태블릿을 거꾸로 달아 전면 카메라가 가로 화면 가운데 아래다.
  태블릿 가로(≥900px, 터치) + 전면 카메라 스캐너 켜짐 + 장바구니에 메뉴가 있을 때 `#kiosk-qr-aim`(미리보기 + "카메라 ▼")을
  그 위에 띄운다(`updateQrAim`). 인식되면 미리보기 테두리만 초록(문구는 안 바꿈). 기본 결제 메뉴가 있으면 장바구니가 늘 차 있어 사실상 상시 표시. 거리 안내("20cm", 선명도로
  너무 가까움 추정)는 넣었다가 사용자 결정으로 뺐다 - 미리보기로 맞춘다. 회원 앱 QR 안내는 그대로 둔다(사용자 결정).
  **화면 끄기 = 절전(2026-12-13)**: `turnOffKioskScreen`이 QR 카메라를 끄고(`qrSuspendedForScreenOff`, 기억값은 그대로) `wakeKioskScreen`이 다시 연다.
  카드 리더는 APK `MainActivity.setScreenDimmed`가 `cardReaderManager.onPause()/onResume()`(앱 내려갈 때와 같은 경로)으로 멈추고 되살린다 -
  꺼진 동안 액티비티가 resume돼도 안 연다(`screenDimmed`/`activityResumed`). 그래서 새 APK에선 꺼진 화면을 **터치로만** 깨운다(옛 APK는 카드로도).
  깨운 직후 0.4초는 투명 덮개가 터치를 받아 아래 버튼이 안 눌린다. 페이지를 새로 불러오면 `setScreenDimmed(false)`로 네이티브 절전을 푼다.
  kiosk.html 뒤쪽 마크업이 닫히지 않은 div 안으로 파싱돼서(body 직속처럼 보여도 숨은 모달 안) JS가 이 상자를 body 끝으로 옮긴다.
  **화면 켜짐 유지(2026-12-14)**: 태블릿 "화면 자동 꺼짐"으로 화면이 꺼지면 WebView가 멈춰 소켓이 끊기고 5분 뒤 오프라인 알림이 갔다(식당 키오스크,
  접속 기록에 재접속 시도조차 없음). kiosk 플레이버 APK(1.0.57+)가 `FLAG_KEEP_SCREEN_ON`, kiosk.js가 `navigator.wakeLock`(옛 APK·브라우저용)으로 막는다.
  절전은 "화면 끄기"(밝기 0)로 - 이건 연결을 유지한다.
- **홈 화면에 앱 설치 버튼(2026-11-15, #pwa-install, `src/pwa-install.js`)**: 피드백 1위가 "PWA 설치가 안 된다"였는데
  운영 /user는 크롬 설치 조건을 통과한다(설치 오류 없음, beforeinstallprompt 발생) - 막히는 건 카카오톡·네이버 등 앱 안
  브라우저, 아이폰(자동 설치 창 없음), 메뉴를 못 찾는 경우. 로그인 화면 아래 버튼 + 내 정보 설정 행이 `beforeinstallprompt`가
  있으면 바로 설치 창, 없으면 환경별 안내 모달(카카오톡 `kakaotalk://web/openExternal`, 다른 앱 안 브라우저 `intent://…package=
  com.android.chrome`, 아이폰 공유 → 홈 화면에 추가, 삼성 인터넷/크롬 메뉴 위치). standalone/회원 APK에서는 숨김.
- **세이프 브라우징 "위험한 사이트" 재발(2026-11-15)**: Search Console 사유는 "사용자 로그인 시 의심되는 피싱 감지됨" - 회원이
  다른 사이트(구글 등) 비밀번호를 회원 앱에 입력하면 크롬 비밀번호 보호가 신고하는 것으로 추정. 위험 사이트로 걸리면 크롬이
  PWA 설치도 막는다("이 앱을 설치할 수 없습니다"). Search Console 소유 확인 파일 `frontend/google87327644ca54e16e.html`은
  **지우지 말 것**. 재검토 요청 때 약속한 대로 비밀번호 정하기/변경 화면에 재사용 금지 안내(`.pw-reuse-note`)를 넣었다.
  duckdns 서브도메인은 평판이 낮아 재발 가능 - 근본 해결은 자체 도메인 이전. 2026-11-16 확인: 재검토 통과(duckdns 상태 "안전").
- **교회 도메인 `pay.somangchurch.or.kr`(2026-11-16)**: 교회 DNS(church-love.com NS)에 A 168.110.113.17 등록됨. 운영 서버에
  별도 nginx 사이트 `/etc/nginx/sites-available/somangpay-church`(duckdns 설정 복사본, server_name/인증서 경로만 다름) +
  certbot 인증서(`--nginx`, 자동 갱신 dry-run 통과). 지금은 **두 주소가 같은 서비스를 병행**한다 - 아직 APK(`build.gradle`
  TARGET_URL)·`PUBLIC_BASE_URL`(docker-compose)·`manifest-user.json` related_applications·`AdminAlertService`·deploy 스크립트는
  duckdns 그대로. 이전하면 회원은 출처가 바뀌어 다시 로그인/앱 재설치/알림 재허용이 필요하고, 옛 주소는 301로 넘긴다.
  주의: 교회 도메인 아래라 세이프 브라우징에 다시 걸리면 `somangchurch.or.kr` 전체(교회 홈페이지)가 영향받을 수 있다
  (duckdns.org는 Public Suffix라 그 주소만 걸렸다) - 이전 전에 Search Console에 도메인 속성(DNS TXT) 등록 권장.
  duckdns 설정을 고칠 땐 `somangpay-church`도 같이 고칠 것(location 블록이 복사본이다).
- **viewport-fit=cover(2026-11-16)**: 삼성 인터넷으로 설치한 PWA는 상태바/제스처 바 밑까지 그려 헤더·탭바가 잘렸다.
  user.html viewport에 `viewport-fit=cover`를 넣어 `env(safe-area-inset-*)`가 실제 값을 갖게 했다(헤더·탭바·본문 아래 여백이 이미
  env()를 쓴다). 관리자 앱은 아직 안 넣음. **그래도 삼성 인터넷 PWA는 env()를 0으로 준다**(실기기 진단: standalone, 화면 전체
  411x891@2.625, safe-area 0 - 진단은 상단 제목/로그인 로고 5번 탭, `src/vp-debug.js`) → `pwa-install.js`가 삼성 + standalone +
  env 0일 때 `html.pwa-inset-fallback`을 걸어 위 32px(실측 상태바)/아래 16px(제스처 바)을 직접 준다. 3버튼 내비는 아래가 모자랄 수 있음.
- "이미 설치돼 있어요": 설치된 앱으로 한 번 열리면 localStorage `somang_pwa_installed`(브라우저 탭과 공유) + 크롬
  `getInstalledRelatedApps`(manifest-user.json `related_applications`)로 판단, `beforeinstallprompt`가 오면 지운다.
- QR 결제 화면 가로 모드(2026-11-16): 휴대폰을 돌리면 QR이 탭바에 가려져서, 가로 + 높이 560px 이하면 카드를 2열(QR 왼쪽 = 화면 높이 맞춤
  `calc(100dvh - 11rem)`, 이름/안내/잔액 오른쪽)로 바꾼다(style.css `.user-qr-card` 미디어쿼리).
- **Chrome으로 열기(2026-11-19)**: 갤럭시는 기본 브라우저가 삼성 인터넷이라 설치/푸시가 헷갈려서, 안드로이드 카카오톡의 설치 버튼은
  `intent://…package=com.android.chrome;S.browser_fallback_url=…`로 Chrome을 연다(아이폰 카카오톡은 openExternal → Safari).
  삼성 인터넷 안내에도 "Chrome으로 열기" 버튼. 주소에 `?chrome=1`을 붙이면(설치 안내 QR용) 안드로이드에서 진짜 Chrome이 아닌 곳에서
  열릴 때 자동으로 Chrome으로 넘기고, Chrome에선 표시만 지운다(`pwa-install.js handleChromeParam`). Chrome이 없으면 fallback으로
  지금 브라우저에서 그대로 열린다(반복 없음).
- **삼성 인터넷 → Chrome(2026-12-08)**: 삼성 인터넷으로 설치한 앱은 알림 권한 창을 못 띄우고 `requestPermission`·`pushManager.subscribe`
  둘 다 응답이 없다(실기기, 서버엔 push 요청이 안 옴). 그래서 안드로이드에서 진짜 Chrome이 아니면 **설치 버튼이 바로 Chrome을 연다**
  (`startPwaInstall` 맨 앞, Chrome이 없을 때만 "여기서 설치하기"로 브라우저별 안내), 삼성 인터넷 앱에서 알림 스위치를 누르면 (권한이 이미
  허용된 경우가 아니면) 기다리지 않고 "Chrome으로 열기" 확인 창(`window.openSomangInChrome`). 푸시 켜기는 단계를 상태 줄에 보여 준다(`setPushStep`).
- **푸시 켜기 단계별 시간 제한(2026-11-19)**: 삼성 인터넷 PWA에서 "처리 중…"에 멈춤 제보 - 서비스워커 ready/권한 요청/
  pushManager.subscribe 중 하나가 응답 안 하면 무한 대기였다. `user.js pushStepTimeout`/`getPushRegistration`(등록 없으면 다시
  register)로 단계마다 끊고 상태 줄·알림에 어느 단계인지("서비스워커 준비 응답 없음", "푸시 서비스 응답 없음" 등) 띄운다.
- **화면 회전**: manifest-user.json의 `"orientation": "any"`는 안드로이드에서 시스템 회전 잠금을 무시해서 뺐다(없으면 시스템 설정을
  따름). 관리자/키오스크 manifest는 그대로. 설치된 PWA는 매니페스트 갱신이 늦게 반영될 수 있음(재설치하면 즉시).
- 로그인 화면(#login-b): 오류는 알림 모달이 아니라 입력칸 아래 `#login-error` 한 줄
  (`showLoginError`/`clearLoginError`), 비밀번호 "보기" 토글, 로그인 버튼은 `--user-card-bg`
  남색. `.ig-login*`는 user.html 전용이라 instagram-theme.css에 있어도 다른 화면 영향 없음.
- 회원 앱 라이트 모드 본문 글자는 `#262626`(거의 검정) 대신 회색 섞인 차콜 `#383a45`
  (사용자 피드백 "너무 검은색"). `<body class="page-user">` 스코프로 `--text-main`만 덮어써서
  관리자/키오스크는 그대로(instagram-theme.css의 `body.page-user` 블록).
- **도움말 · 가이드 영상(2026-12-08, `src/guide-help.js`, 회원·관리자 앱)**: 앱바 "가가" 왼쪽 물음표 버튼 → 글자 크기 창과 같은 모양의 창 →
  "가이드 영상 보기" → 전체 화면 영상 화면(위 재생기 iframe + 아래 장 목록). 이 기기에서 처음 로그인하면(localStorage
  `user_guide_seen` 없음) 한 번 자동으로 뜬다. 재생기는 mp4가 아니라 모션그래픽 그대로 - `frontend/guide-video/`
  (`player.html?ch=<id>`, `chapters.json`, `audio/member.mp3`, `clips/*.mp4`)는 ~/somangpay-guide에서
  `python3 gen_embed.py member ~/somangpay/frontend/guide-video --fonts /src/fonts/`, 관리자 편은
  `python3 gen_embed.py admin ~/somangpay/frontend/guide-video/admin --fonts /src/fonts/`로 만든다(대본을 고치면 다시 돌릴 것).
  **이 폴더는 .gitignore**(바이너리 약 34MB, 고칠 때마다 덮어씀 - 사용자 결정) - deploy.sh가 작업 폴더를 그대로 올리므로
  배포하는 머신에 이 폴더가 있어야 한다(없으면 위 명령으로 먼저 생성). 앱 안 영상에서는 마무리 장면을 뺐다(사용자 요청).
  관리자 앱은 같은 guide-help.js를 `data-base="guide-video/admin/" data-seen-key="admin_guide_seen"`으로 로드하고,
  updateAdminHeader가 `mountGuideHelpButton()`, completeAdminLogin이 첫 로그인 표시를 부른다.
  dev의 `/guide/`는 가이드 미리보기 서버(basic auth)라 경로를 `/guide-video/`로 했다. sw.js는 `/guide-video/`를 거치지 않는다
  (Range 206). 영상 화면을 열 때 재생기를 미리 띄워 장을 누르면 `guidePlayChapter(id)`로 바로 재생(자동재생 제한 회피).
  Playwright 크로미움은 H.264를 못 트니 테스트할 땐 `--webm`으로 따로 만든 사본을 쓸 것.
- **관리자 로그인 화면(2026-12-08)**: 회원 앱 로그인(.ig-login*)과 같은 전체 화면 페이지 - `#admin-pin-modal`은 id와
  showModal/hideModal은 그대로고 `.admin-login-page`(instagram-theme.css)가 덮개를 앱 배경으로 바꾼다. 로고 logo-mark-admin,
  "소망페이 관리자", 휴대폰/비밀번호(보기 토글) + 남색 로그인. 아래 "홈 화면에 앱 설치"는
  (PIN 키패드는 2026-12-08 관리자 앱 PIN 로그인을 없애며 뺐다) 회원 앱과 같은 `pwa-install.js`를 `data-app-path="/admin" data-app-name="소망페이 관리자" data-installed-key=...`로 불러 쓴다
  (관리자 APK·설치된 PWA에선 숨김). 로그인 화면이 z-index 1250이라 설치 안내/알림 창은 1300으로 올렸다. 내용이 화면보다 길면
  가운데 정렬이 위쪽을 잘라 스크롤도 안 되므로 auto 여백으로 가운데에 둔다.
- **버튼은 남색으로 통일(2026-12-07)**: 회원/관리자 앱은 `body.page-user/page-admin`에 `--btn-accent`(= `--user-card-bg` #2d326e)를
  두고 instagram-theme.css 기본 버튼·`.btn-primary`·필터 칩·세그먼트 선택이 그걸 쓴다(키오스크는 변수 없음 → 그대로). 링크·토글·
  아이콘 같은 버튼 아닌 액센트는 그대로 연보라. 새 버튼도 `var(--btn-accent, var(--accent-cyan))`.
- UI 액센트 연보라(`--accent-cyan`)를 남색으로 바꿀지는 아직 결정 전(회원 앱만 먼저 → 관리자
  → 키오스크는 보류 쪽으로 검토안 제시). 이번 홈 변경은 회원 앱 전용 클래스와 새 토큰
  (`--user-pending-bg`/`--user-pending-ink`, instagram-theme.css `:root`)만 써서 다른 화면에
  영향 없음.
- 관리자 앱(admin.html)에도 같은 원칙 적용(2026-10-22, #admin-b): `<body class="page-admin">`로
  차콜 글자색 공유, 홈 = 회원 앱과 같은 잔액 카드 컴포넌트(`.user-card-widget` 재사용, 11.5rem 고정,
  "회원 N명의 보유 잔액") + 오늘/이번 달
  표(토글 없앰, `.admin-period-summary`) + 최근 입금 3건(`renderHomeRecentDeposits`, 평범한
  "완료" 배지는 뺌), 회원 목록/상세는 "일반"/"활성" 같은 기본값 배지를 숨기고 연락처를
  `formatPhoneDisplay`로 하이픈 표시, 회원 상세 잔액은 남색 카드 + 아래 충전/차감 버튼, PIN
  오류는 모달 대신 `#admin-pin-error` 한 줄, 인증 버튼은 남색(`.admin-pin-submit`). 처리 대기
  (대기+오류)는 별도 빨간 배너를 없애고 회원 앱 충전 대기처럼 **카드 자체를 대기 상태**로
  바꿔 위쪽에 "처리 대기 N건" + [충전함에서 처리하기], 아래 남색 띠에 총 보유 잔액/회원수를
  둔다(사용자 요청 "충전 처리랑 똑같이", `renderDashboard`). 색만 회원 앱 초록 대신 주황
  `--admin-pending-bg #c2410c`(사용자 요청). `buildDepositEvents(filter)`는
  인자를 안 주면 충전함 필터를 따른다.

## 키오스크 카드 리더 / QR 스캐너 켜짐 유지 (2026-11-07)

- 실사용 리더는 NFC-X(벤더 HID, VID 0x0483/PID 0x4343, `reader/VendorHidUidReader`). **증상**: 리더를
  꽂은 채 앱을 껐다 켜면 배지는 "NFC 스캔 활성화"인데 카드가 안 읽히고, 뺐다 꽂아야 됐다. 추정 원인은
  앱 종료(onPause) 때 폴링 스레드가 전송 도중 연결을 닫아 호스트-리더 엔드포인트 데이터 토글이 어긋난 것
  (리더가 요청을 중복 패킷으로 보고 버림). 대응: 세션을 열 때 `connection.setInterface()`로 양쪽 토글을
  초기화(`CardReaderManager.resetInterfaceState`, 재열거 없음 → USB 권한 유지), 세션을 닫을 때 폴링
  스레드를 최대 700ms 기다려 전송 중간에 끊지 않음(`joinQuietly`). USB 권한 응답 대기 중엔
  `getCurrentModeName()`이 NONE을 돌려줘 배지가 거짓으로 켜져 보이지 않게 했다. 실기기 확인 전이라 그래도
  재현되면 다음 후보는 리더 펌웨어 자체가 멈춘 경우(전원 재인가 외엔 방법 없음 - `resetDevice()`는 숨은 API +
  재열거로 권한이 날아감).
- **7바이트 UID 카드(NTAG215 스티커 등)**: NFC-X 리더는 앞 4바이트만 보낸다(2026-11-15 운영 확인 - 관리자 앱 등록
  `04:EB:AA:13:D4:2A:81` → 키오스크 `04:EB:AA:13`). `VendorHidUidReader.pollForUid`의 UID 길이 공식
  (`dataLength - 15`)이 4바이트 카드 캡처로만 검증된 탓으로 추정. 앱 수정 전까지 백엔드 `services/card_lookup.find_card_by_uid`
  (결제·키오스크 관리자 카드 인증)가 4바이트 UID로 못 찾으면 그 4바이트로 시작하는 7바이트 NFC 카드가 **하나뿐일 때** 그 카드로 본다.
  반대로 7바이트 UID(ACR122U 등)가 정확히 안 맞으면 NFC-X 키오스크에서 등록돼 **앞 4바이트로 잘려 저장된** NFC 카드를 찾는다.
- **ACR122U(CCID, VID 0x072F/PID 0x2200) 지원(2026-12-24 APK 1.0.59, 식당 키오스크 15556에서 카드·회원 폰 HCE 결제 실기기 확인)**: 일반 NFC 카드(7바이트 UID 전체)와
  회원 폰 HCE 결제(회원 앱 `HceTokenService`, SELECT AID `F05350415901` → `SP1.<키 id>.<step>.<코드>`)를 같이 읽는다.
  `CardReaderManager`는 CCID를 가장 먼저 고르므로 NFC-X와 같이 꽂혀 있으면 ACR122U가 쓰인다. `reader/CcidUidReader`:
  평소 200ms마다 GetSlotStatus(0x65 → 0x81, bStatus 하위 2비트 0 활성/1 있음/2 없음)로 유무만 보고, 새로 올라오면
  IccPowerOn → ATR → (저장형 카드 ATR = RID `A0 00 00 03 06`이 아니면) SELECT AID → `SP1.`이면 그 값, 아니면 GET UID(`FF CA 00 00 00`).
  **올려 둔 동안 한 번만 읽는다** - HCE 토큰은 30초마다 바뀌어 값 비교로 중복을 막으면 폰을 올려 둔 채 칸이 넘어갈 때 두 번 결제된다.
  없음이 3번(약 0.6초) 이어져야 다음 태그, 읽기 실패는 올려 둔 동안 3번까지. 응답 bSeq 확인(늦게 온 이전 응답 버림), 시간 연장/명령 실패
  비트, 64바이트 넘는 응답 이어 받기, USB 전송 5번 연속 실패면 세션 종료(재평가). 슬롯 상태가 한 번도 "있음"을 안 주면 1초마다 IccPowerOn을
  직접 보내 보고, 그게 ATR을 주면 `presence path=POWER_ON_PROBE`로 고정(새 카드 = IccPowerOn, 남아 있음 = GET UID). 정상 리더면
  `presence path=SLOT_STATUS`. 세션 시작 때 Escape(0x6B)로 `FF 00 52 00 00`(카드 감지 부저 끄기, 키오스크 웹이 이미 소리를 냄),
  실패하면 첫 카드 때 XfrBlock으로 한 번 더(실패 무시). `usb_device_filter.xml`에 1839/8704 추가(권한 "항상 사용").
  HCE 폰은 회원 앱이 로그인돼 키(`storeHceKey`)가 있어야 SP1을 준다 - 없으면 폰의 임의 4바이트 UID(보통 `08:…`)가 가서 "등록되지 않은 카드".
  **실기기 점검**: `adb logcat -s CcidUidReader CardReaderManager` → ① "CCID session started", "buzzer off via Escape: ok"
  ② 카드 올림 → "presence path=…", "reading card: ATR …", "card UID read: 04:…(7 bytes)" 한 번만 ③ 뗌 → "card removed" ④ 회원 폰(앱 로그인,
  화면 켜짐) → "HCE token read: SP1…" 한 번만, 30초 넘게 올려 둬도 재발화 없음 ⑤ NFC-X에서 4바이트로 등록된 카드로 결제 되는지(7→4 조회)
  ⑥ 부저가 울리는지 ⑦ 뽑았다 꽂기 / 앱 재시작 / 화면 끄기·켜기 후에도 읽히는지.
  **CCID엔 SET_INTERFACE를 보내지 않는다**: 1.0.57까지는 NFC-X용 토글 초기화(`resetInterfaceState`)를 CCID에도 보냈는데 ACR122U(펌웨어 2.14)가
  거부(false)한 직후 첫 bulk OUT부터 즉시 실패 → 5초마다 세션 재시작 고리였다. 이제 벤더 HID에만 쓴다.
  **응답 밀림 복구**: 세션을 전송 도중 닫은 뒤(화면 끄기 등) ACR122U 응답이 명령 2개씩 늦게 나오는 상태가 됐다(로그 `discard stale ... bSeq 4 (want 0)`
  뒤 타임아웃 반복, 뽑았다 꽂아야 풀림, IN 비우기로는 안 나옴 - 다음 명령을 보내야 나온다). `exchange`가 늦은 응답을 받고 150ms 안에 내 응답이 없으면
  GetSlotStatus를 더 보내(최대 4개) 밀어낸다(`realigned cmd ... after N pump(s)` 로그).
  밀어내기만으론 리더 상태가 계속 꼬여 없는 카드(ATR `3B 00`)가 잡혀서, 1.0.61부터 세션 시작 때와 늦은 응답이 쌓일 때 **CCID ABORT**(클래스 요청 0x01 +
  `PC_to_RDR_Abort` 0x72, 같은 bSeq)로 리더를 동기화하고(`resync (...)` 로그), 전송 실패 5번이면 숨은 `resetDevice()`를 한 번 시도한다. 원인 차단으로
  세션을 닫을 때 CCID 폴링 스레드는 interrupt하지 않고 최대 2.5초 기다린다(카드 명령 최대 2초라 700ms면 전송 도중에 닫혔다).
- **결제 응답 속도(2026-12-24)**: `/api/payments/pay`가 관리자·회원 웹푸시를 다 보낸 뒤 응답해서 태그 → "감사합니다"가 1.4초 넘게 걸렸다.
  이제 푸시는 FastAPI `BackgroundTasks`로 응답 뒤에 새 `SessionLocal()` 세션으로 보낸다(요청 세션은 응답 뒤 닫힘 - ORM 객체 대신 값만 넘길 것).
- QR 스캐너(카메라)는 상단 QR 배지로 켜고 끄며, 그 상태를 기기 localStorage(`somang_kiosk_qr_enabled`)에
  기억해 시작할 때 `restoreKioskQrScanner()`가 다시 켠다(실패해도 알림 없이 로그만).
  설정(PIN 창)에 들어가면 결제 오작동 방지로 카메라를 끄지만, PIN 취소/설정 닫기 때
  `resumeQrAfterSettings()`가 같은 기억값으로 다시 켠다(PIN 성공 → 설정 화면 전환 때는 안 켬).

## 관리자 권한 / 인증 방식 (2026-11-08, #admin-account)

- 관리자 권한은 **일반 회원 계정에 얹는다**(`users.is_admin`, 회원 상세 "관리자 권한" 스위치,
  `PUT /api/admin/users/{id}/admin-privilege`). role은 USER 그대로라 회원 목록/결제/입금 매칭에 평소처럼 나온다.
  `role == "ADMIN"`인 시드 계정("admin")은 PIN 세션용으로만 남는다.
- **관리자 앱 PIN 로그인은 없앴다(2026-12-08, 사용자 결정)** - 관리자 앱은 관리자 권한 회원 계정(휴대폰 + 회원 앱 비밀번호)으로만
  들어오고 PIN은 키오스크 설정 진입에만 남는다. `admin_auth.configured/effective_mode("admin_app")`는 늘 "account"(관리자 회원이 없어도
  PIN으로 열어 주지 않음), 설정 탭 방식 선택 줄도 뺐다. 그래서 들어올 수 있는 마지막 관리자(활성 + 앱 비밀번호 + 휴대폰)의 권한 회수는
  400으로 막는다(`update_admin_privilege`). 아래 PIN 폴백 설명은 이제 키오스크에만 해당한다.
- 인증 방식은 화면별로 고른다(설정 탭 "관리자 인증", `app_settings` 키 `admin_auth_mode.admin_app|kiosk`,
  `services/admin_auth.py`): 관리자 앱 = PIN / 계정(관리자 권한 회원의 휴대폰 + **회원 앱과 같은 비밀번호**,
  `POST /api/admin/login`), 키오스크 설정 = PIN / QR·NFC(관리자 권한 회원의 QR 코드나 NFC 카드,
  `POST /api/admin/verify-auth {card_uid, surface:"kiosk"}`). **기본값은 둘 다 계정 방식**이지만 들어갈 수 있는
  관리자 회원이 없으면(관리자 앱은 앱 비밀번호를 정한 회원 기준) 잠기지 않게 **PIN으로 동작**한다(`effective_mode`,
  공개 조회 `GET /api/auth-config`가 이 실제 값을 준다). 그래서 첫 관리자 회원이 생기는 순간 방식이 바뀐다.
- **키오스크 설정 진입 방식은 키오스크마다**(2026-11-21): `kiosk_devices.admin_auth_mode`(NULL = 기본 account), 관리자 앱
  키오스크 상세 "설정 진입" PIN / QR·NFC에서 고른다(설정 탭엔 관리자 앱 로그인만 남음). 컬럼 추가 때 옛 전체 설정
  (`app_settings admin_auth_mode.kiosk`)을 기존 키오스크로 복사했고 그 키는 더 안 쓴다. 키오스크는 `/api/auth-config?device_uuid=`,
  `verify-auth {device_uuid}`로 자기 방식을 받고, 토큰 purpose에 `_d<키오스크 id>`가 붙어 그 키오스크 방식이 바뀌면 끊긴다.
- 관리자 토큰은 purpose 토큰 `admin_<pin|account>_<admin_app|kiosk>`. `require_admin_auth`/`ws_admin`이 매 요청
  `admin_auth.resolve_token`으로 **그 화면의 지금 방식과 맞는지 + 계정이면 아직 활성·관리자인지** 다시 본다 →
  방식을 바꾸거나 권한을 회수하면 기존 세션이 바로 끊긴다(문자 발송/입금 감지 태블릿도 다시 로그인 필요).
  이 기능 전 형식(`:` 구분)의 옛 PIN 토큰은 관리자 앱 PIN 세션으로만 인정. 회원 앱 토큰은 관리자 API에 못 쓴다.
- 키오스크 QR·NFC 방식: 인증 창이 떠 있는 동안 카메라를 잠깐 켜고(꺼져 있었으면), 읽힌 QR/NFC는
  `triggerKioskPayment` 맨 위에서 결제 대신 `verifyKioskAdminCard`로 간다. 회원 앱 QR 화면을 그대로 비추면 된다
  (QR은 30초마다 바뀌어 지난 스크린샷으로는 못 들어온다 - 아래 "결제 QR").

## 결제 QR - 매번 바뀜 (2026-12-07, #dynamic-qr, `services/dynamic_qr.py`)

- 고정 QR(회원마다 UUID, `nfc_cards.card_type='QR_CODE'`)은 도용 위험으로 **즉시 폐기**(사용자 결정) - 결제·키오스크 관리자
  인증 모두 "예전 QR이에요"로 거절한다(행은 남아 있지만 안 씀). NFC 카드는 그대로 고정값.
- 회원 앱이 로그인한 기기마다 `POST /api/users/me/qr-key`로 비밀키(`user_qr_keys`, 회원당 최대 3개)를 받아 localStorage
  (`user_qr_key`)에 두고, 30초 칸(step = unix초//30)마다 HMAC-SHA256 → base32 앞 10자로 코드를 계산해
  `SP1.<키 id>.<step>.<코드>`를 QR로 그린다(user.js `tickUserQr`, 오프라인에서도 계속 바뀜, 아래 남은 시간 막대).
  휴대폰 시계는 서버 시각과의 차이(`user_qr_clock_offset`)로 보정, 서버는 지난 2칸~다음 1칸을 받는다.
- **같은 칸 QR 재사용 허용(2026-12-12 사용자 결정)**: 예전엔 성공한 칸(`last_step`) 이하를 "이미 사용한 QR"로 거절했는데 없앴다 -
  시간 칸(지난 2칸~다음 1칸)만 맞으면 몇 번이든 받는다. `consume`은 이제 `last_step`/`last_used_at` 기록만 한다. 30초 안 같은 회원
  반복 결제는 "추가 결제?" 확인(UC-08)이 따로 묻는다. 결제 뒤 서버가 WS `qr` 신호 → 앱은 키만 다시 확인하고 지금 시각 칸을 그대로 그린다(예전처럼 다음 칸으로 앞지르면 남은 시간 막대가 끝에 멈춰 있었다). 관리자 앱 "NFC/QR 검색"은 `POST /api/admin/qr/resolve`(읽기만).
- **키 3개 한도 폐기 순서(2026-12-24)**: 새 키를 받을 때 넘치는 키는 발급 순서가 아니라 **가장 오래 안 쓴 것**(last_used_at, 없으면 created_at)부터
  폐기한다(`dynamic_qr.issue_key`). 예전엔 다른 기기에서 키를 하나 받자 안 쓴 키 둘은 남고 휴대폰 NFC(HCE) 결제에 쓰던 키가 폐기됐다. 휴대폰
  NFC 키는 회원 앱이 열릴 때(로그인·복귀 `loadUserQrCard` → `syncHceKey`)만 새로 받는다. 결제 코드가 QR 사유(폐기·시간 지남 등, detail에 "QR")로
  거절되면 휴대폰 NFC든 카메라 QR이든 키오스크는 "결제에 실패했습니다." / "앱을 실행하여 정보를 갱신해주세요."(TTS "결제에 실패했습니다.",
  `showHceRefreshFailure`)를 띄운다(예전 "QR을 읽을 수 없어요"는 없앰). 테스트 모드 시뮬레이션에 "📱 휴대폰 정보 만료" 버튼.
- 키 폐기: 로그아웃(`DELETE /api/users/me/qr-key/{id}`), 비밀번호 변경, 관리자 회원 상세 "결제 QR → QR 초기화"
  (`POST /api/admin/users/{id}/qr-reset`). 앱은 QR 화면을 열 때·복귀할 때 키가 살아 있는지 확인하고 없으면 새로 받는다.
- 키오스크 쪽 코드는 그대로(읽은 문자열을 서버로 보낼 뿐). 회원 APK 웹뷰/PWA 모두 https라 `crypto.subtle` 사용 가능.
- PIN 시도 제한(`register_pin_attempt`)은 **PIN에만** 건다. uvicorn에 `--proxy-headers`가 없어 모든 요청 IP가
  docker 게이트웨이로 같게 보이므로 IP별 제한이 사실상 전역이다 - 계정 로그인은 번호별 키(`admin-login:<phone>`).
- **관리자 웹푸시 묶기(2026-12-20, `sw.js showGroupedNotification`)**: url이 `/admin?category=…`인 알림은 tag `admin-<category>`로
  한 알림에 묶는다 - 떠 있던 알림의 `data.items`에 새 건을 더해 "결제 발생 3건" + 최근 건부터 6줄. 여러 건이면 클릭 url에서 entity_id를 뺀다.
  알림을 지우면 새로 쌓인다. 회원 앱 알림·category 없는 알림은 한 건씩. 관리자 APK 네이티브 알림(`AdminAlertService`)은 아직 한 건씩.
- 푸시 구독은 `push_subscriptions.audience`(user/admin)로 회원 앱/관리자 앱을 나눈다 - 같은 회원이 두 앱에서
  구독할 수 있게 됐기 때문. `send_push_to_admins`는 audience=admin + 아직 관리자인 계정만.
- 주의(dev 테스트): 백엔드 기동 때 `_backfill_qr_uuids`가 UUID 형식이 아닌 QR card_uid를 재발급한다 - 가짜 QR
  UID로 테스트 카드를 만들면 재시작 뒤 바뀐다.

## 실시간(WebSocket) / 키오스크 온라인 판정

- 백엔드는 `uvicorn --workers 4`로 뜨는데(`backend/Dockerfile`), `ws_manager.ConnectionManager`
  는 **프로세스 로컬 인메모리**라 어떤 워커에 붙은 WS 소켓은 그 워커만 안다. 그래서 `notify_admins` /
  `notify_admins_alert` / `notify_user` / `notify_kiosk` / `notify_all_kiosks`는 직접 보내지 않고
  **Postgres LISTEN/NOTIFY 버스**(채널 `somangpay_ws`, `ws_manager._publish` → `pg_notify`)로 올리고,
  워커마다 하나씩 도는 리스너 스레드(`start_ws_bus`, startup)가 받아 자기 소켓에 전달한다(2026-11-08 -
  그 전엔 메뉴 추가/삭제 신호가 키오스크 4대 중 1대 꼴로만 닿았다, dev에서 소켓 12개 중 1개 수신 재현 →
  수정 후 12/12). 리스너 연결은 autocommit이라 잠금을 안 쥔다(`pg_stat_activity`에 `idle` + `LISTEN
  somangpay_ws` 4줄이 정상). sqlite이거나 이 워커 리스너가 아직 안 붙었으면 자기 워커에 직접 보낸다.
  payload 7,500바이트 초과도 로컬 전달만. 새 WS 신호도 반드시 이 `notify_*` 함수들을 거칠 것
  (`manager.broadcast_*`를 직접 부르면 다시 워커 로컬이 된다).
- WS 기반 상태를 "지금 켜져 있나?" 판정에 직접 쓰면 안 된다(소켓은 여전히 워커 로컬).
- **키오스크 온라인 여부**는 그래서 `KioskDevice.last_seen_at`(naive UTC) **신선도**로
  본다(`main.py`의 `_kiosk_is_online_at`, `KIOSK_ONLINE_TTL_SECONDS = WS_PING_INTERVAL*3
  = 60초`). `_ws_keepalive_loop`의 `on_tick`이 **포그라운드일 때만** 20초마다
  `last_seen_at`을 갱신한다.
- 키오스크 화면(모바일 PWA 포함)이 백그라운드로 가면 `kiosk.js`가 WS로
  `{"type":"visibility","hidden":true}`를 보내고, 서버(`ws_kiosk`)는 하트비트를 멈추고
  `_expire_kiosk_last_seen`으로 `last_seen_at`을 TTL 밖으로 밀어 **즉시 오프라인**으로
  표기되게 한다. 포그라운드 복귀 시 `{hidden:false}` + 재연결로 되살아난다.
  `ws-client.js`는 이걸 위해 `send()`와 `onOpen` 콜백을 노출한다.
- **키오스크 끊김/복구 알림**(2026-11-22, `services/kiosk_watch.py`, 문자 발송 기기 감시와 같은 1분 루프): 등록된 키오스크가
  5분 넘게 오프라인이면 "키오스크 연결 끊김", 그 뒤 붙으면 "다시 연결됨"(웹푸시 + 관리자 APK, category `kiosk` → 키오스크 탭).
  핑퐁 방지: 5분 유예, 복구는 끊김을 실제로 보낸 경우에만, 키오스크별 마지막 알림 뒤 30분은 새 끊김을 미뤘다가(그 사이 붙으면 조용히
  지움) 쿨다운 뒤에도 끊겨 있으면 보냄, 처음 표시할 때 이미 1시간 넘게 조용했던 기기는 알리지 않음(skipped). 상태 컬럼
  `offline_marked_at`/`offline_alert`/`status_alerted_at`, 전이는 조건부 UPDATE. 화면을 끄거나 백그라운드로 보내도 5분 뒤 끊김으로 잡힌다.
- **키오스크 배터리(2026-12-14)**: kiosk.js가 WS 연결 때 + 1분마다(값이 같으면 5분에 한 번) `{"type":"battery", level, charging}`을 보내고
  `ws_kiosk`가 `kiosk_devices.battery_level/battery_charging/battery_updated_at`에 저장(충전기 연결 변화·10% 구간 변화면 `notify_admins(["stats"])`).
  값은 APK 1.0.56+ `AndroidInterface.getBatteryStatus()`(sticky ACTION_BATTERY_CHANGED, 충전 = 충전 중/완충), 없으면 `navigator.getBattery()`.
  관리자 앱 키오스크 목록·상세 상태 줄 뒤에 `kioskBatteryHtml`(충전 중 초록 ⚡, 20% 이하 빨강, 오프라인이면 마지막 값 흐리게) - `/admin/kiosks/status` 경량 폴링도 같이 준다.
  **배터리 부족 알림**: 50% 이하·25% 이하로 떨어질 때 관리자에게 한 번씩(웹푸시 + 관리자 APK, category `kiosk`, `_save_kiosk_battery`).
  `battery_alert_level`에 이미 알린 기준을 두고 기준 + 5%p 넘게 올라야 풀린다(49↔51 핑퐁 방지). 이전 값이 없는 첫 보고는 알리지 않음. 충전 중인데 떨어지면 충전기 확인 문구.
- **키오스크 원격 조작(2026-12-15, `tools/kiosk-remote/`)**: 관리자 앱 키오스크 상세 "원격 조작 → 화면 열기"로 태블릿 화면을 실시간으로 보고 터치한다.
  운영 서버엔 Tailscale/adb가 없어서(개인 tailnet에 결제 서버를 넣지 않기로) **중계는 dev 인스턴스**에서 돈다: systemd user `kiosk-remote.service`
  (`relay.py`, 127.0.0.1:8765, dev nginx `/kiosk-remote/` → wss) → Tailscale userspace SOCKS5(127.0.0.1:18081) → 태블릿 adb(:5555) → scrcpy-server v3.3.4
  (`~/kiosk-remote/`, `fetch-server.sh`가 받고 SHA-256 확인, H.264 1280px 30fps). 운영 백엔드는 `kiosk_devices.remote_host`(Tailscale IP, 상세에서 입력, 100.64.0.0/10만)와
  `POST /api/admin/kiosks/{id}/remote-session`(1분·1회용 HMAC 접속권, `.env` `KIOSK_REMOTE_URL`/`KIOSK_REMOTE_SECRET` - 비면 503)만 맡는다. 중계 비밀키는
  dev `~/.config/kiosk-remote.env`의 `KIOSK_REMOTE_SECRETS`(운영,dev 두 개). 브라우저는 WebCodecs로 디코딩(H.264 없는 Playwright 크로미움은 안내 문구만),
  조작은 JSON(touch/key/back/text/scroll/reset/panel)만 중계가 scrcpy 제어 메시지로 바꿔 통과. 키오스크당 세션 1개, 최대 30분. dev 인스턴스가 꺼지면 원격 조작만 안 된다.
  화면(2026-12-15 사용자 요청): 영상 바로 아래 같은 폭으로 안드로이드 내비게이션 바(최근 앱 | 홈 | 뒤로, scrcpy 키 이벤트), 그 아래 키오스크 앱바와 같은 버튼
  (NFC·QR 배지, 새로고침, 화면 고정 자물쇠, 설정, 화면 끄기 - 꺼져 있으면 "화면 켜기")은 adb가 아니라 `POST /api/admin/kiosks/{id}/command {cmd}` → WS
  `{type:"command"}` → kiosk.js `runKioskRemoteCommand`(앱바 버튼과 같은 함수). 버튼 모양은 kiosk.js가 1.5초마다 바뀌면 보내는 WS `{type:"state"}`
  (`kiosk_devices.remote_state` JSON) → `GET /api/admin/kiosks/{id}/remote-state` 1.5초 폴링.
  카메라 칸(scrcpy 카메라)을 쓰는 동안 QR 스캐너는 `remote_cam_hold`(관리자 앱이 20초마다 갱신)로 비켜 두고 닫을 때 `remote_cam_release` -
  켜짐 기억값(`somang_kiosk_qr_enabled`)은 안 건드리고 갱신이 끊기면 45초 뒤 키오스크가 스스로 다시 켠다(kiosk.js `holdQrForRemoteCamera`).
  예전 "qr" 토글 방식은 닫기를 안 누르고 나가면 QR이 꺼진 채 남았다(2026-12-20 식당 키오스크).
  adb 키는 dev 서버 `~/.android/adbkey`(태블릿에서 "항상 허용"됨). 태블릿 Tailscale: somangpay-kiosk-1 = 100.114.117.46(USIM·문자 발송, 식당 키오스크),
  kiosk-2 = 100.74.251.29(식당 키오스크1).
  **새 태블릿 ADB 셋업 (2026-12-16)**:
  - **Tailscale APK는 공식 `1.106.4` 고정**: `https://pkgs.tailscale.com/stable/tailscale-android-universal-1.106.4.apk`
    (SHA-256 `2e74591e1f7ddee4d1070ebe3b1cd7a5786dd882759d0d9a7ca25552147ca7e1`). 최신 `1.106.6`은 실행 직후 Go 패닉(`malformed version.Long value`)으로 종료되므로 쓰지 않는다.
  - **현장 최소 작업**(Android 11+ 기준, USB/PC 불필요): 키오스크 앱 고정 해제 → Tailscale `1.106.4` 설치·로그인(`100.x.x.x` IP 확인) →
    설정에서 **항상 켜진 VPN** 켜기 → 개발자 옵션(USB 디버깅 + Wi-Fi 연결 후 무선 디버깅) → 연결 포트(5자리)·페어링 포트·6자리 코드·Tailscale IP 전달
    (Android 10 이하/무선 디버깅 미지원 기기만 PC USB로 `adb tcpip 5555`).
  - **dev 서버(`dev-somangpay`) 원격 일괄 처리**: SOCKS5(`127.0.0.1:18081`) 경유 `adb pair`/`connect` →
    `adb shell settings put global adb_allowed_connection_time 0`(7일 만료 해제) →
    `adb shell dumpsys deviceidle whitelist +com.tailscale.ipn`(절전 예외) → `adb tcpip 5555` 전환·재연결 확인.
  - **마무리**: Tailscale 웹 콘솔 Disable key expiry + 관리자 앱 키오스크 상세 `remote_host`에 `100.x.x.x` 등록(재부팅 시 `5555`는 닫히므로 재설정 필요).
- 무거운 `GET /api/admin/kiosks`(단말기당 매출 집계 쿼리 4개)와 분리해서, 온라인 점만
  갱신하는 경량 `GET /api/admin/kiosks/status`가 있다. `admin.js`의 30초 폴링과 "stats"
  실시간 갱신은 키오스크 탭을 실제로 보고 있을 때가 아니면 이 경량 쪽만 쓴다.
- 매출 집계는 `payment_transactions(kiosk_device_id, status, created_at)` +
  `payment_transaction_items(payment_transaction_id)` 인덱스에 의존한다(`database.py`
  마이그레이션). 없으면 목록이 5~10초씩 걸린다.
- **WS 핸들러는 DB 세션을 소켓 수명 동안 쥐고 있으면 안 된다(2026-10-23 운영 장애)**: `ws_admin`/
  `ws_user`가 `Depends(get_db)`로 회원을 조회한 뒤 세션을 그대로 들고 있어서 "idle in transaction"으로
  `users` 읽기 잠금이 소켓 내내 남았다. 배포 때 먼저 뜬 워커에 관리자 태블릿이 재접속한 상태에서 늦게
  뜬 워커의 마이그레이션 `ALTER TABLE users ADD COLUMN IF NOT EXISTS`(컬럼이 있어도 ACCESS EXCLUSIVE를
  잡는다)가 그 뒤에서 기다렸고, 그 뒤로 **모든 `users` 조회가 줄을 서서 로그인/결제가 12분간 멈췄다**.
  `pg_terminate_backend`로 그 세션을 끊어 복구. 재발 방지: 두 핸들러가 인증 직후 `db.close()`,
  `_run_migration_step`은 postgres에서 `SET LOCAL lock_timeout = '3s'`(못 잡으면 그 단계만 건너뜀).
  진단: `docker exec somangpay-db psql ... -c "select pid,state,wait_event_type,now()-xact_start,
  left(query,90) from pg_stat_activity ..."`에서 `idle in transaction` + 뒤에 줄 선 `Lock relation`을 본다.

## 문자(SMS) 발송 대기열 (2026-10-22, #sms-outbox)

- 문자를 실제로 보낼 수 있는 건 **관리자 APK(안드로이드 SmsManager)뿐**이다. 웹/PWA 관리자 화면과
  백엔드는 DB 대기열(`sms_outbox` 테이블)에 넣기만 하고, 설정 탭에서 **"이 기기에서 문자 발송"을
  켠 관리자 APK**가 가져가 그 폰의 번호/요금제로 보낸다. 기본값은 꺼짐(켤 때 `SEND_SMS` 런타임 권한
  요청) - 관리자 APK가 여러 대여도 켠 기기만 참여한다.
- 백엔드에서 자동 발송을 붙일 땐 `app/services/sms_outbox.enqueue_sms(db, phone, body, source="system",
  user_id=...)` 한 줄. API: `POST /api/admin/sms`(user_id 또는 to_phone), `GET /api/admin/sms`,
  `GET /api/admin/sms/senders`, `POST /api/admin/sms/{id}/cancel|retry`, APK 전용
  `POST /api/admin/sms/claim`, `POST /api/admin/sms/{id}/result`.
- 흐름: QUEUED → (APK claim, `FOR UPDATE SKIP LOCKED`로 한 건은 한 기기만) SENDING → SENT/FAILED.
  결과 보고 없이 10분 넘게 SENDING이면 다음 claim 때 QUEUED로 되돌림(3회 넘으면 FAILED), 24시간
  아무 기기도 안 가져간 QUEUED는 만료(FAILED). 재시도는 새 행으로 다시 넣는다.
- APK(`SmsOutboxSender.java`)는 `AdminAlertService`(상시 포그라운드 서비스)가 20초마다 폴링하고,
  `notify_admins(["sms"])` 갱신 신호를 받으면 즉시 가져간다(WS가 워커 로컬이라 폴링이 기본).
  폴링이 곧 하트비트라 `sms_sender_devices.last_seen_at` 90초 이내면 "연결됨"으로 표시된다.
- **절전 함정**(2026-10-25 운영에서 발생): 발송 기기(갤럭시 탭) 화면이 꺼진 뒤 Doze에 들어가
  Handler 20초 타이머가 멈춰 인증 문자가 안 나갔다. 그래서 발송이 켜져 있는 동안
  `AdminAlertService`가 `PARTIAL_WAKE_LOCK`을 잡고, 발송을 켤 때 배터리 최적화 예외(
  `ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`)를 요청한다(예외가 없으면 Doze가 wake lock/네트워크를
  무시). 설정 탭은 예외가 꺼져 있으면 경고 + "배터리 최적화 끄기" 버튼을 띄운다. 삼성 기기는 추가로
  설정 > 배터리 > 백그라운드 사용 제한에서 "절전 예외 앱"에 넣어 두는 게 안전하다.
- **발송 기기 끊김 알림**(2026-11-21, `services/sms_sender_watch.py`): 발송 기기가 5분 넘게 폴링하지 않으면 관리자 전원에게
  "문자 발송 기기 연결 끊김"(웹푸시 + 관리자 APK 알림, category `sms_sender` → 설정 탭), 다시 연결되면 "다시 연결됨"을 끊길 때마다
  한 번씩(`sms_sender_devices.offline_alerted_at`, 워커 4개라 조건부 UPDATE). 1분 주기 루프. 기기에서 "이 기기에서 문자 발송"을 끄면
  admin.js가 `DELETE /api/admin/sms/senders/{id}`로 목록에서 빼서 알림이 안 간다. 안 쓰는 기기는 설정 탭 "목록에서 빼기".
- 안드로이드는 짧은 시간에 많이 보내면(기본 30분 30건 안팎, 기기별 차이) 기기에 확인 팝업을 띄우고,
  통신사도 하루 발송량/스팸 제한이 있다 - 대량 단체문자 용도가 아니다.
- 이 서버(aarch64)엔 Android SDK가 없어 APK 빌드는 CI에서만 된다. 네이티브 코드 컴파일 확인은
  android.jar(platform-35) + okhttp/zxing/androidx 클래스 jar를 classpath로 `javac`만 돌려서 했다
  (BuildConfig/R은 스텁) - aapt/lint는 못 돌리니 CI 결과를 꼭 확인할 것.

### 문자를 쓰는 기능

- **로그인 화면 순서**(2026-10-25 사용자 요청): 처음엔 휴대폰 번호만 → "다음" → `POST /api/users/login/check`
  가 고른 단계로 간다. 비밀번호를 정한 활성 회원 → 비밀번호 칸이 열림(그다음 `/api/users/login`),
  가입 전 활성 회원 → 문자 인증, 없는 번호/비활성/정지 → 오류 줄(`_login_block_reason` 문구).
  비밀번호 칸이 열린 뒤 번호를 고치면 1단계로 돌아간다(user.js `resetLoginPasswordStep`).
- **첫 로그인 문자 인증(#activation)**: `users.password_set`이 False인 회원(직접 비밀번호를 정한 적
  없음 - 컬럼 추가 시점에 기본 1234가 아닌 회원만 True로 이전)은 로그인하면 403
  `{"code":"activation_required"}` → 회원 앱이 `/api/users/activation/request|status|verify|complete`
  로 6자리 인증번호(문자) → 비밀번호 설정(재확인) → 활성 + 자동 로그인. 유효시간 1분은 **문자가
  실제로 발송된 시각(sms.sent_at)부터** 잰다(APK 폴링 지연 보정). 1분 안 재요청은 같은 번호 재사용,
  하루 10번, 번호당 5번 틀리면 재발급. 발송 기기가 "연결됨"이 아니어도 거절하지 않고
  대기열에 넣는다 - 2분(`SEND_TIMEOUT_SECONDS`) 안에 못 나가면 실패로 보고 그 문자는 CANCELED(뒤늦게
  엉뚱한 번호가 가지 않게). 그래도 운영에 발송 기기(관리자 APK) 하나는 항상 깨어 있어야 한다. 카드/키오스크
  결제는 `password_set`과 무관(`status`만 봄). 관리자 화면 발송 목록에선 인증번호를 가린다.
- **비밀번호 초기화(2026-12-13)**: ① 회원·관리자 로그인 화면 "비밀번호를 잊어버렸어요"(번호 입력 후) → `/users/login/check` →
  `/users/activation/request {reset:true}`(비밀번호를 정한 회원도 인증번호를 받음) → 같은 verify/complete. **인증을 마치기 전엔 옛
  비밀번호가 그대로**라 남이 번호만 넣어 잠글 수 없다. 이미 정했던 회원은 complete 때 결제 QR 키도 새로(비밀번호 변경과 같게).
  관리자 앱은 같은 단계를 로그인 화면 안 폼(`admin-act-*`, admin.js `startAdminForgotPassword`)으로 하고 끝나면 새 비밀번호로 바로 관리자 로그인.
  ② 관리자 회원 상세 "문자 보내기" 위 "비밀번호 초기화" → `POST /api/admin/users/{id}/password-reset` - 비밀번호만 지워
  가입 전(`password_set` False, hash NULL)으로. 잔액·상태·권한·QR·로그인된 기기는 그대로, 마지막 관리자는 400.
- **미완료 충전 안내(#deposit-reminder)**: 회원에게 매칭된 PENDING 입금이 24시간 넘게 확정 안 되면
  문자 1회(`bank_transactions.reminder_sent_at`, 7일 넘은 건은 제외). 문구는 충전 대기 안내 + 앱 충전/'제외' + 헌금 계좌 아님(2026-12-14 사용자 문구, 약 110자). 기동 시 뜨는 루프가 10분마다
  `services/deposit_reminder.send_due_reminders` - 워커 4개가 같이 돌아도 조건부 UPDATE로 한 번만.
  **문자에 링크를 넣지 않는다**(2026-10-25) - 링크 + 로그인/결제 문자는 스미싱 형식이라 운영 주소가
  Google 세이프 브라우징 "위험한 사이트"로 걸렸다. 본인 입금이 아니면 교회 사무실로 연락받는다.
  예전 문자에 들어간 본인 아님 링크(`/user?deny=<입금id>-<회원id>-<서명>` → 회원 앱 모달 →
  `POST /api/deposits/deny/<토큰>` → 입금을 ERROR로 돌리고 관리자 알림)는 계속 동작하게 남겨 뒀다.
  세이프 브라우징 재검토는 Google Search Console 소유 확인(google*.html 파일) 후 요청한다.
  `PUBLIC_BASE_URL`은 docker-compose 기본값이 운영 도메인, dev 서버 `.env`엔 dev 도메인을 넣어 뒀다.
  **활성(`status=ACTIVE`)이면서 가입한(`password_set`) 회원에게만** 보낸다(#inactive).

## 가족(2026-12-06, #family, `services/family.py`)

- 대표자 한 명의 `credit_balance`를 가족이 함께 쓴다. 구성원은 `users.family_head_id`=대표자, 자기 잔액은 늘 0(등록 때
  남은 잔액은 대표자에게 합침, `FAMILY_TRANSFER` 기록). 돈이 움직이는 곳(키오스크 결제·관리자 충전/차감·입금 충전 확정)은
  `family.lock_wallet(db, user)`로 지갑(대표자)을 잠그고 그쪽을 바꾼다. 결제 가격은 **결제한 사람** 유형(아이 = 어린이 가격).
  구성원 결제/입금엔 `wallet_user_id`(대표자)가 찍히고, 이용 내역·홈 통계는 지갑 기준으로 가족 전체가 같이 본다
  (다른 사람 건엔 이름이 붙음). 새로 돈을 바꾸는 경로를 만들면 반드시 지갑 기준으로 할 것.
- 초대(회원 앱 내 정보 → 가족): 대표자(또는 가족 없는 회원)만, 이름 + 생년월일. 이름은 동명이인 꼬리(A/B)를 **양쪽 다 떼고**
  비교한다(초대하는 사람이 A/B를 모를 수 있음). 명단에 없으면 등록 불가(요청도 안 만듦), 한 명 + 휴대폰 있음 → 그 번호로
  인증번호 문자(10분, `source="family"` - 비활성 회원에게도 감), 대표자가 입력하면 등록. 휴대폰 없음 / 같은 이름·생년월일이
  여럿 → 관리자 요청(PENDING_ADMIN, 관리자 홈 주황 카드 + 푸시 category `family`).
- 관리자는 인증 없이 직권으로: 회원 상세 "가족" 카드에서 추가/빼기/대표로, 요청 승인(대상 고르기)/거절. 등록되면 비활성 회원도
  활성이 된다. 대표자는 삭제 불가(먼저 대표를 바꾸거나 가족을 풀 것). 빼면 돈은 대표자에게 남는다.
- 가족 목록은 **연장자가 위**(생년월일순, 없으면 아래 - `members_of`, 회원 앱 `sortFamilyByAge`는 구성원 화면에서 대표자도 섞어
  정렬하고 "대표" 태그). 대표자의 빼기 버튼은 관리자 키오스크 삭제 버튼과 같은 빨간(에러) 톤 "삭제" 버튼(`.family-row-remove`).

## 회원 상태: 활성 / 비활성 / 정지 (2026-10-22, #inactive)

- **비활성 회원도 직접 가입하면 활성(2026-12-03)**: 가입 전(`password_set` False) 비활성 회원은 로그인 화면에서 문자 인증 →
  비밀번호 설정을 할 수 있고, 마치면 `status=ACTIVE`가 된다(`account_activation.can_activate`/`complete`). 인증 문자만
  `sms_outbox.blocked_recipient(source="activation")` 예외로 비활성 회원에게 나간다. 비밀번호를 정한 뒤 관리자가 비활성으로 바꾼
  회원은 계속 로그인 불가. 가입 전에 들어온 입금은 아래 규칙대로 INACTIVE로 남는다(가입해도 되살리지 않음).
- `users.status`는 `ACTIVE` / `INACTIVE` / `SUSPENDED`. **비활성(INACTIVE)**은 아직 서비스를 열어주지
  않은 회원(교적 명단으로 일괄 등록한 사람 등) - 회원 목록엔 회색 "비활성" 배지로 그대로 보이고,
  회원 상세 **이름 오른쪽 스위치**로 활성/비활성을 바꾼다. **정지(SUSPENDED)**는 분실 등으로 막은
  회원이라 목록에서 숨기고(개발자 메뉴의 정지 목록), 정보수정 모달의 "계정 정지/정지 해제"로만 바꾼다.
- 차단 쪽 코드는 전부 `status == "ACTIVE"`를 본다 - 그래서 비활성/정지는 똑같이 **로그인, 첫 로그인
  인증 문자, 결제(`/api/payments/pay`), 입금 자동 매칭(→ ERROR + 메모 "비활성 회원(이름) 입금 - 활성화
  후 처리"), 관리자 직권 충전/입금 지정, 모든 문자 발송**이 막힌다. 문자는 `enqueue_sms`가 받는 사람
  (user_id 또는 그 번호의 회원)을 검사하고, APK claim 때 한 번 더 걸러 대기 중 비활성으로 바뀐 건은
  FAILED로 버린다. 새 차단 경로를 만들 땐 `!= "SUSPENDED"`가 아니라 `== "ACTIVE"`로 검사할 것.
- **비활성 회원 입금 = `bank_transactions.status='INACTIVE'`**: 입금자명이 비활성 회원과 같으면
  오류(ERROR)가 아니라 INACTIVE로 매칭(matched_user_id는 채움)하고 **아무것도 안 한다** - 충전/관리자
  알림/안내 문자/회원 앱 내역 전부 없음, 상세 모달은 읽기 전용. 그 회원이 시스템을 안 쓰던 때 현장에서
  바로 쓴 입금이라 **나중에 활성화해도 되살리지 않는다**(사용자 결정). `deposit_matcher.park_inactive_deposits`
  가 미처리(PENDING/ERROR) 건을 INACTIVE로 옮기는데, 백엔드 기동 때(전체), 회원을 비활성으로 바꿀 때
  (그 회원), 명단 일괄 등록 때 돈다 - "본인 입금 아님"으로 돌아온 ERROR는 제외. 정지 회원 입금은 ERROR.
- **입금 감지는 문자만(2026-12-06)**: 감지 기기가 같은 입금을 문자(SMS_NATIVE_)와 은행 앱 알림(PUSH_NATIVE_)으로 거의 동시에
  받아 기기 안 중복 검사를 둘 다 통과 → 두 건 등록 → 회원이 둘 다 충전해 이중 충전됐다. 사용자 결정으로 서버
  (`admin_add_bank_transaction`)가 `PUSH`로 시작하는 등록을 409로 거절한다(기기 로그엔 "등록 실패 (HTTP 409)").
- **입금자명 매칭 규칙**(`deposit_matcher.pick_owner`/`name_matches`, admin.js `bestDepositCandidate`도 같은 기준,
  2026-12-06 변경): 충전 대상은 활성 회원뿐이라 **활성 회원끼리만** 본다 - 이름이 입금자명과 그대로 같은 활성 회원이 한 명이면
  그 회원, 아니면 입금자명 + 동명이인 꼬리 한 글자(A~Z)까지 맞는 활성 회원이 한 명일 때 그 회원(PENDING). 활성 이지원 +
  비활성 이지원B면 이지원. 활성 후보가 여럿이면 ERROR + 메모 "동명이인 N명 (…)", 아무도 없으면 "이름이 같은 회원 없음".
  활성 후보가 아예 없을 때만 예전 규칙(상태 무관 딱 한 명)으로 비활성=INACTIVE, 정지=ERROR. 숫자 꼬리(홍길동1)는 규칙 밖.
  **로마자(외국인) 이름(2026-12-10)**: 회원 "Tola Sisay Hirpa" ↔ 은행 문자 "TOLASISAY"(띄어쓰기 없음·대문자·뒤 잘림). 입금자명에 한글이
  없고 로마자면 공백·기호 빼고 대문자로 맞춰 같거나, 입금자명이 6자 이상이고 회원 이름이 그걸로 시작하면 매칭(`latin_name_matches`,
  admin.js `depositNameMatchQuality`도 같은 기준). 여럿 걸리면 지금처럼 오류(동명이인)로.
- **충전함**: 모든 필터가 시간순(최신 먼저) + KST 날짜 머리말(오늘/어제/날짜)로 묶음. 2026-12-10부터 사용자 관리와 같은 형태 -
  검색창(입금자명·회원·신고자·메모·금액) + 날짜(시작~끝, KST 등록일, 빠른 선택 오늘/어제/7일/30일/이번 달) + 같은 폭 칩
  대기/오류/신고/완료(CREDITED+CREDITED_MANUAL)/기타/비활성(이름 위·건수 아래, 하나만, 다시 누르면 해제 = 전체, 건수는 검색·날짜 적용 기준)은
  고정이고 목록만 스크롤(`FIXED_HEIGHT_VIEWS`의 `--inbox-view-h`). 조건이 걸리면 "필터 해제 (N건 · 합계)".
  날짜·칩은 평소 접혀 있고 검색창 오른쪽 "필터" 버튼(걸린 조건 수 배지)으로 펼친다(`toggleFilterPanel`, 회원 목록 칩도 같음).
  입금 상세 모달(대기/오류만 처리 가능)은 하단 고정 줄에 처리 버튼 하나 + 닫기 - 회원이 선택돼 있으면
  "충전 처리", 아니면 "기타 처리". 메모 칸이 기타 처리 사유를 겸하고, 관리자가 안 건드렸으면 기본값이
  선택 상태를 따라간다("확인 후 처리" / "잘못된 입금"). 선택된 회원을 다시 누르면 해제.
- **회원이 충전 대기 입금 제외(2026-12-10)**: 계좌이체를 다른 용도(헌금 등)와 병행 중이라 충전 대상이 아닌 입금도 충전 대기에 뜬다.
  회원 앱 대기 카드 "제외"(그 입금이 매칭된 **본인만**, 가족은 불가) → ① 내가 보낸 돈이 아님 = ERROR + 매칭 해제 + 관리자 "본인 입금 아님
  신고" 알림(문자 링크 deny와 같은 `_report_deposit_not_mine`), ② 내가 보냈지만 충전 건 아님 = OTHER(알림 없음).
  `POST /api/bank-transactions/{id}/exclude {kind: NOT_MINE|NOT_CHARGE}`. 구분은 메모 글자가 아니라 `bank_transactions.member_report`
  + `reported_by_user_id`(NOT_MINE은 매칭이 풀리니 신고자는 여기에만 남는다). 충전함은 **"신고" 칩을 오류와 분리**(오류 칩엔 신고 건 제외),
  신고 건 상세는 신고한 회원을 자동 선택하지 않는다. 기타(OTHER) 건은 상세에 **"되돌리기"**(`POST /api/admin/bank-transactions/{id}/reopen`)
  - 매칭된 활성 회원이 있으면 그 회원 충전 대기(PENDING), 없으면 오류로.
- **시니어/어린이 가격(2026-12-03)**: `user_type`에 `CHILD`(어린이 = 초등학생)를 추가했다. 태어난 해 기준 한국 나이 8~13세
  (생일 무관, `member_age.CHILD_KOREAN_AGE`)면 자동 CHILD, 미취학은 식권 무료라 대상 아님. SENIOR와 CHILD는 같은 할인가
  `price_senior`(화면 이름 "시니어·어린이 가격")를 쓴다(`member_age.DISCOUNT_TYPES`). 해가 바뀌면 10분 루프가 14살을 GENERAL로.
- **나이/시니어**(2026-10-25 변경): 나이(출생연도 `birth_year`)는 뺐다 - 교인 명단에 생년월일이 생겨서
  `users.birth_date`만 쓴다(컬럼은 마이그레이션에서 DROP). 시니어는 **생년월일 기준 만 70세 이상 자동**
  (`services/member_age.py` `SENIOR_AGE`): 관리자 등록/수정·명단 등록 때 적용되고, 10분 주기 루프
  (`_run_deposit_reminders`)가 생일 지나 70세가 된 회원을 SENIOR로 바꾼다. 생년월일이 없는 회원만
  관리자가 고른 구분을 그대로 쓴다. 가격 계산은 저장된 `user_type`을 본다.
- 직분/소속은 `users.church_position` / `church_group`(참고용), 프로필 사진은 `user_photos` 테이블
  (목록 조회를 가볍게 하려고 분리) + `users.photo_updated_at`(NULL이면 사진 없음). 사진 API
  `GET /api/admin/users/{id}/photo`는 관리자 토큰이 필요해서 admin.js가 fetch → blob URL로 띄운다.
- **교인 명단으로 회원 전체 교체**(2026-10-25, 교적 프로그램 "교인 리스트" 엑셀 1,827명):
  `python -m app.tools.import_members <dir> [--apply]`(backend 컨테이너 안, `--apply` 없으면 미리보기).
  **교체 도구다** - 관리자 계정·메뉴·키오스크·가맹점·문자 발송 기기만 남기고 회원과 카드·사진·충전/결제/
  입금 이력·푸시 구독·문자 대기열을 지운 뒤 다시 만든다. 운영에서 돌리기 전 반드시 `pg_dump` 백업.
  `<dir>/members.jsonl`(`{no,name,phone,birth_date,position,group,photo}`) + `photos/` - 엑셀의 사진은
  시트에 박힌 이미지(xl/drawings 앵커의 행으로 회원과 맞춤, 270장이 같은 "사진 없음" gif라 제외)라
  로컬에서 뽑아 쓴다. 전원 INACTIVE + 가입 전(비밀번호 없음) + 잔액 0 + QR 새로 발급, 동명이인은 명단
  뒤쪽부터 B/C.., 같은 휴대폰 번호는 **가장 나이 많은 사람만** 갖고 나머지는 번호 없이(username
  `member-<명단 No>`). 명단은 실제 교인 개인정보라 **저장소에 넣지 말고** 컨테이너 /tmp에 잠깐 복사해
  쓰고 지운다. (그 전 버전은 지저스온 직분자명단 802명을 adb로 긁어 나이와 함께 넣었다 - 2026-10-22.)

## 개발/운영 환경 구분 (디버그 뱃지)

개발 서버에서 뜨는 아이콘에는 빨간 "DEV" 리본이 붙어 운영과 눈으로 구분된다.
판별 기준은 도메인이 아니라 **`frontend/app-env.js`** 한 파일이다.

- `frontend/app-env.js`는 저장소에 `window.__APP_ENV__ = 'development'`로 커밋돼 있다.
  개발 docker는 `frontend/`를 volume 마운트로 그대로 서빙하므로 항상 개발로 뜬다.
- `deploy.sh`의 `deploy_frontend()`가 실서버의 `/var/www/somangpay/app-env.js`를
  `'production'`으로 덮어쓴다. 즉 "운영"은 *deploy.sh를 거쳤다*는 사실로만 정의되고
  코드 어디에도 도메인 문자열이 없다.
- `frontend/src/env-badge.js`가 `<head>`에서 이 값을 읽어, 개발일 때만 favicon /
  apple-touch-icon / `<link rel=manifest>` / `logo-mark*.svg`의 href 확장자 앞에
  `-debug`를 끼워넣어 뱃지 버전(`*-debug.{ico,png,svg,json}`)으로 교체하고 `<title>`에
  `[DEV]`를 붙인다. kiosk/user/admin/index 네 페이지 모두 `app-env.js` → `env-badge.js`
  순서로 로드한다.
- 뱃지 붙은 에셋은 `frontend/icons/*-debug.png`, `frontend/*-debug.ico`,
  `frontend/manifest*-debug.json` 등으로 미리 커밋돼 있다. 원본 아이콘/매니페스트를
  바꾸면 `python3 frontend/tools/gen-debug-icons.py`로 `-debug` 세트(+ 안드로이드
  `ic_debug_ribbon.png`)를 다시 만든다.
- **주의**: 실서버 nginx가 `/app-env.js`를 강하게 캐시하면 첫 배포 후 한동안 옛
  development 값이 남아 운영 사이트에 뱃지가 보일 수 있다. 그럴 땐 실서버 nginx에
  `/app-env.js` no-cache 규칙을 추가한다(이 저장소 `frontend/nginx.conf`는 개발
  docker용이라 실서버엔 반영 안 됨).

### 디버그 APK

`android_kiosk`에 `debug` 빌드타입이 있다(`./gradlew assembleKioskDebug` 등).

- `applicationId`에 `.debug` 접미사가 붙어(`com.somangpay.kiosk.debug`) 기기에 운영
  APK와 나란히 설치된다. `versionName`엔 `-dev` 접미사.
- 런처 아이콘은 `app/src/debug/res/` 오버레이가 각 플레이버 마크 위에 빨간 DEV 리본
  (`ic_debug_ribbon.png`)을 얹어 운영 빌드와 구분한다(어댑티브 아이콘 foreground 교체).
- WebView가 붙는 URL은 `AppConfig.TARGET_URL`이 `BuildConfig.DEBUG`로 고른다 -
  release는 `TARGET_URL`(운영), debug는 `DEV_TARGET_URL`(개발 서버). 코드에서
  `BuildConfig.TARGET_URL`을 직접 쓰지 말고 `AppConfig.TARGET_URL`을 쓸 것.
- `DEV_TARGET_URL`의 기본 호스트는 build.gradle의 `devTargetHost`에 박혀 있고, 지금은
  dev 전용 OCI 서버(`https://dev-somangpay.duckdns.org`, 위 6번)를 가리킨다 - 예전
  cloudflare 퀵터널처럼 재시작마다 바뀌지 않는다. 다른 서버로 붙여야 하면 파일 수정 없이
  `./gradlew assembleKioskDebug -PdevTargetHost=https://<다른-주소>`로 덮어쓴다.
- CI(`release-apk.yml`)는 `assemble*Release`만 돌리므로 debug 빌드타입/오버레이의
  영향을 받지 않는다.

## 월페이퍼 · 야간 절전 (2026-12-15)

- **구성**: 공용 미디어 라이브러리(`screensaver_items` + `backend/data/screensaver/`) + 단말기별 설정(`kiosk_devices.screensaver_*`, `night_off_*`). UI 표기는 "월페이퍼"(내부 식별자/API 경로는 `screensaver`).
- **업로드/스트리밍**: 관리자 브라우저가 이미지를 최대 1920px(EXIF 반영)로 축소하고 영상 첫 프레임 썸네일을 480px JPEG로 뽑아 `POST /api/admin/screensaver/items`에 보낸다(이미지 20MB / 영상 100MB). `GET /api/screensaver/media/{filename}`은 HTTP 206 Range와 `immutable` 캐시 헤더로 서빙하며, `frontend/sw.js`는 이 경로를 가로채지 않는다.
- **nginx 업로드 한도 주의**: nginx 기본 `client_max_body_size`는 1MB라 영상 업로드를 위해 `location /api/`에 `client_max_body_size 110m;` + `proxy_request_buffering off;`가 필요하다(`somangpay-dev`, `somangpay`, `somangpay-church` 모두 적용).
- **키오스크 동작**: 유휴 대기 후 야간 시간대(KST, `night_off_start`~`night_off_end`)면 화면 끄기(`source: "night"` → `night_off_end`에 자동 복귀), 낮이면 월페이퍼 재생(영상은 무음 `muted playsinline`, 사진은 `contain` + 흐린 배경 복사본 + 느린 Ken Burns + 90초마다 모서리 이동 시계·터치 배지). 월페이퍼 중 QR 카메라는 끄되 NFC 리더는 유지하며, NFC/QR/카드 태깅 시 **결제하지 않고 월페이퍼만 해제**한다. 수동 "화면 끄기"(`source: "manual"`)는 항상 최우선.

## CLAUDE.md 유지보수

- 작업하다가 알게 된 중요한 내용(반복될 만한 절차, 헷갈리기 쉬운 함정, 프로젝트 고유
  규칙 등)은 그때그때 이 파일에 업데이트한다. 세션이 끝나면 휘발되는 대화 맥락에만
  남겨두지 않는다.
- 이 파일에 이미 적힌 내용이 실제와 달라졌다면(절차가 바뀌었거나 더 이상 유효하지
  않은 경우) 발견 즉시 최신 상태로 반영한다.
- 이 파일에서 잘못된 내용(오류)을 발견하면 임의로 고치지 말고, 사용자에게 알리고
  허락을 받은 뒤에 수정한다.

## 완료/중단/질문 시 알림

작업이 끝났을 때, 진행 중 막혀서 사용자의 판단/입력이 필요할 때, 또는 질문이 생겼을 때는
**항상 `PushNotification` 도구로 알린다.** 이 도구는 터미널(PC) 알림과 모바일 push를
자동으로 함께 처리하므로 PC/앱 환경을 따로 분기할 필요는 없다 - 그냥 매번 호출하면 된다.
Stop 훅으로는 이 동작을 대신할 수 없으니(에이전트가 직접 도구를 호출해야 함), 세션 내내
지켜야 할 기본 동작으로 취급한다. 아주 짧은 작업이었다는 이유로 생략하지 않는다.
