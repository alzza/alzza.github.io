# alzza.github.io

Astro. 라이브: https://alzza.github.io/

바닐라 스냅샷: 태그 `vanilla-v1`

## 로컬

```bash
npm install
npm run dev
```

http://localhost:4321

## 무엇을 고치나

| 하고 싶은 일 | 파일 |
|---|---|
| 노트 추가/수정 | `src/content/notes/이름.md` (홈 목록도 같이 갱신) |
| **모든 Note Page 공통 UI 규격** | [`docs/note-page-format.md`](docs/note-page-format.md), [`AGENTS.md`](AGENTS.md)의 `모든 Note Page의 공통 형식` |
| 노트 LD / RLL 그림 | `AGENTS.md`의 `## 노트 LD`를 먼저 읽는다. 새 렌더러를 만들지 않는다 |
| 홈 타일 | `src/pages/index.astro` |
| 춘천 일정 | `src/pages/chuncheon/index.astro` |
| 지도·코스 좌표 | `src/pages/chuncheon/map.astro`, `src/data/chuncheon.ts` |
| 헤더 | `src/components/Header.astro` |
| 색·테마 | `src/styles/global.css` |

자세한 예시: 사이트 노트 [페이지 올리고 고치는 법](https://alzza.github.io/notes/how-to-post/) 또는 `src/content/notes/how-to-post.md`

## 배포

`main` 푸시 → GitHub Actions → Pages. HTML을 루트에 직접 올리지 않는다.

## Note Page 공통 디자인

앞으로 작성하거나 개편하는 모든 Note Page는 [`docs/note-page-format.md`](docs/note-page-format.md)를 기본 형식으로 사용한다. System/Light/Dark와 Clean/Editorial/Product/Swiss 선택, 긴 이미지(PNG/WebP/JPG) 및 Print/PDF 내보내기를 포함한다. 예외가 필요하면 이유를 기록한다.

새 노트를 만들 때는 [노트 포맷 예시](https://alzza.github.io/notes/note-format-example.html)와 `public/note-page-template.css`, `public/note-page-template.js`를 참고한다. 노트 기록 전체는 `/notes/`에서 검색과 페이지 이동으로 관리한다.
