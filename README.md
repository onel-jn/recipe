# 오늘 뭐 먹지

한식, 중식, 양식, 일식 레시피를 메뉴 이름이나 재료로 찾는 사이트입니다. 설치나 빌드 없이 `index.html`을 열면 됩니다.

## 레시피 추가하기

`js/recipes.js`의 `RECIPES`에 아래 덩어리를 하나 더 넣습니다.

```js
{
  id: "doenjang-jjigae",          // 주소에 쓰는 영문 이름, 겹치면 안 됨
  name: "된장찌개",
  cuisine: "korean",              // korean, chinese, western, japanese
  image: "images/doenjang.jpg",   // 비우면 메뉴 이름이 대신 보임
  intro: "한 줄 소개",
  servings: "2인분", time: "25분", level: "쉬움", tool: "뚝배기",
  ingredients: [["된장", "2큰술"], ["두부", "1/2모"]],
  steps: ["첫 번째 순서", "두 번째 순서"]
}
```

추천, 달력, 종류별 목록, 검색에는 자동으로 들어갑니다. 지금 있는 16개는 샘플이니 지우고 바꿔도 됩니다.

## 파일

| 파일 | 하는 일 |
| --- | --- |
| `js/recipes.js` | 메뉴 데이터, 재료 사진, 비슷한 말 |
| `css/style.css` | 색과 레이아웃. 색은 맨 위 `:root`에서 바꿈 |
| `js/app.js` | 화면, 검색, 날짜별 추천 |
| `js/drawings.js` | 사진이 없을 때 보이는 샘플 그림 |
| `images/` | 사진 |

제목 글꼴은 [Galmuri](https://github.com/quiple/galmuri) (SIL Open Font License)입니다.
