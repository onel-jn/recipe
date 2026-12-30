# Recipe

레시피와 요리 블로그를 모은 사이트입니다. React, TypeScript, SCSS, Vite로 만들었습니다.

## 실행

```sh
npm install
npm run dev      # 고치면서 바로 보기
npm run build    # dist 폴더에 배포용 파일 만들기
```

## 배포

`main`에 올리면 `.github/workflows/deploy.yml`이 자동으로 빌드해서 GitHub Pages에 올립니다. 저장소 Settings → Pages의 Source가 "GitHub Actions"여야 합니다.

## 무엇을 어디서 고치나

| 하고 싶은 일 | 파일 |
| --- | --- |
| 레시피 추가, 수정 | `src/data/recipes.ts` |
| 블로그 글 추가, 수정 | `src/data/posts.ts` |
| 오늘의 추천 고르기 | `src/data/featured.ts` |
| 홈 화면 앱 이름, 아이콘 | `public/manifest.webmanifest`, `public/icon-*.png` |
| 저염저칼륨식에 나오는 메뉴 | `src/data/low.ts` |
| 재료로 찾기에 나오는 재료 | `src/data/pantry.ts` |
| 제철 달력 수정 | `src/data/seasons.ts` |
| 사진 넣기 | `public/images/` |
| 색, 간격 | `src/styles/_base.scss`의 `:root` |
| 화면별 스타일 | `src/styles/` (header, home, list, recipe, pantry, post, calendar, motion) |
| 화면 구성 | `src/pages/` |
| 카드, 상단 바, 달력 | `src/components/` |
| 검색, 날짜별 추천 | `src/lib/` |

데이터 모양은 `src/types.ts`에 정해 두어서, 빠뜨린 항목이 있으면 `npm run build`가 알려 줍니다.

## 레시피 추가 예시

```ts
{
  id: "doenjang-jjigae",          // 주소에 쓰는 영문 이름, 겹치면 안 됨
  name: "된장찌개",
  cuisine: "korean",              // korean, chinese, western, japanese
  kind: "찌개",
  image: "images/doenjang.jpg",   // 비우면 회색 이미지 자리가 보임
  intro: "한 줄 소개",
  spec: [["분량", "2인분"], ["조리 시간", "25분"]],
  servings: 2,                    // 재료 양이 몇 인분인지. 빼면 배수로 조절
  ingredients: [["된장", "2큰술"], ["두부", "1/2모"]],
  steps: ["첫 번째 순서", "두 번째 순서"],
}
```
