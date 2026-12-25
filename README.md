# 캔버스랩 CanvasLab v1.0.0

원철프로그램연구소의 무료 웹 디자인 에디터 — **썸네일 · 상세페이지 · 홍보물 · PPT**를 브라우저에서 바로 만들고 내보냅니다.

- 라이브: https://woncheollab.com/canvas-lab/
- 회원가입 없음 · 백엔드 0원 · 사진과 작업물은 내 브라우저에만 저장

## 주요 기능

| 카테고리 | 규격 | 템플릿 |
| --- | --- | --- |
| 썸네일 | 유튜브 1280×720 · 쇼츠/릴스 1080×1920 · SNS 1080×1080 | 6종 |
| 상세페이지 | 세로형 860×2400 | 2종 (800px 상·중·하 분할 PNG ZIP 저장) |
| 홍보물 | A4 포스터 1240×1754 · 카드뉴스 1080×1080/1350 · 배너 1200×628 | 5종 |
| PPT | 16:9 1280×720 · 5장 슬라이드 세트 | 2세트 |

### 에디터
- Fabric.js 캔버스: 드래그·리사이즈·회전·복사/붙여넣기(Ctrl+C/V)·삭제(Delete)·Undo/Redo(Ctrl+Z/Y)
- 중앙 스냅 가이드(가로·세로 중앙선에 가까워지면 점선 표시 + 스냅)
- 텍스트(제목·부제목·본문·가격 배지·강조 태그), 도형·배지 10종(사각형·둥근 사각형·원·삼각형·선·화살표·말풍선·별·할인 배지·프레임)
- 내 사진 업로드(JPG·PNG·WEBP, 최대 10MB, 드래그&드롭, 사진 자리 표시자에 자동 맞춤)
- 배경: 단색 컬러 피커 + 추천 팔레트/파스텔/다크 + 그라데이션 12종
- 속성 패널: 글꼴·크기·굵게/기울임/밑줄·글자색·정렬·행간·자간·불투명도·텍스트 배경·그림자 / 채우기·테두리·둥근 모서리·뒤집기·잠금 / 정렬 6종·레이어 순서 4종·복제·삭제
- PPT 모드: 하단 슬라이드 바(추가·복제·삭제·순서 이동)
- 모바일: 하단 도구 독 + 밑에서 올라오는 도구/속성 시트
- 자동 저장: IndexedDB(실패 시 localStorage) · 내 작업함(이어 편집·복제·삭제)

### 내보내기
- PNG / JPG (원본 크기)
- PDF (PPT 모드: 슬라이드별 페이지, 상세페이지: 구간별 페이지)
- PPTX (PPT 모드): 글자·사각형·원·삼각형·선·사진은 파워포인트 기본 객체로, 별·리본·화살표·말풍선·프레임 등 벡터 장식은 PNG로 들어감
- 분할 PNG ZIP (상세페이지 모드): 800px 단위 상단/중단/하단

## 기술 스택
- 정적 HTML / CSS / JS (빌드 없음, GitHub Pages)
- [Fabric.js 5.3.0](https://github.com/fabricjs/fabric.js) — 캔버스 편집
- [PptxGenJS 3.12.0](https://github.com/gitbrent/PptxGenJS) — PPTX 생성
- [jsPDF 2.5.1](https://github.com/parallax/jsPDF) — PDF 생성
- [JSZip 3.10.1](https://github.com/Stuk/jszip) — 분할 PNG ZIP
- 폰트(OFL 1.1): Pretendard, Noto Sans KR, Noto Serif KR, Black Han Sans, Do Hyeon, Jua, Gowun Dodum, Nanum Pen Script

## 폴더 구조
```
index.html          홈 + 에디터 화면
css/styles.css      전체 스타일 (밝은 기본 테마, color-scheme: light only)
js/config.js        브랜드·버전·규격·팔레트·폰트 설정 (이름 변경은 여기서)
js/ui.js            토스트·모달
js/store.js         IndexedDB 작업물 저장
js/templates.js     템플릿 15종 생성기
js/exporter.js      PNG/JPG/PDF/PPTX/분할 PNG 렌더·내보내기
js/editor.js        에디터 코어
js/app.js           홈·라우터·안내 모달
```

## 개인정보
회원가입·로그인·결제가 없고, 업로드한 사진과 작업물은 서버로 전송되지 않습니다. 모든 편집과 내보내기는 브라우저에서만 처리됩니다.

© 2026 원철프로그램연구소 · CanvasLab v1.0.0
