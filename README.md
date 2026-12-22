# oohlib_web

OOH(옥외광고) 미디어 플래닝 플랫폼 **OOHLIB**의 소개 웹사이트입니다.
빌드 과정 없는 정적 사이트(HTML · CSS · Vanilla JS)이며 `https://oohlib.thedatalab.co.kr`(CNAME)로 배포됩니다.

## 페이지

| 파일 | 설명 |
|---|---|
| `index.html` / `en.html` | 메인 랜딩 페이지 (한국어 / 영어) |
| `dooh.html` / `dooh-en.html` | 매체별 가이드: 전광판(DOOH) |
| `bus.html` / `bus-en.html` | 매체별 가이드: 버스 외부광고 |

## 주요 파일

- `styles.css`: 전체 스타일. 수정 후에는 모든 HTML의 `styles.css?v=...` 버전 값을 함께 올려 캐시를 갱신합니다.
- `app.js`: 모바일 메뉴, 기능 탭, 예산 시뮬레이터, 데모 신청 폼 (Google Forms로 전송, GA4 `generate_lead` 이벤트 기록)
- `assets/`: 이미지, 일러스트, 파비콘
- `robots.txt`: 일반 검색엔진은 허용하고 AI 학습용 크롤러는 차단합니다.

## 새 페이지 추가 시 체크리스트

- `<head>`에 description, robots/googlebot, canonical, OG 메타, favicon, hreflang을 넣습니다.
- Pretendard 폰트와 `styles.css`를 메인과 같은 버전으로 불러옵니다.
- GA4 태그(`G-DMZ83ZRR64`)를 넣습니다.

## 로컬 미리보기

```bash
python3 -m http.server 8000
# http://localhost:8000
```
