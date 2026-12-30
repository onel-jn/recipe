import { RecipeCard } from "../components/Cards";
import { Grid } from "../components/Grid";
import { CUISINES, LOW, LOW_NAME, LOW_RECIPES, cuisineKeys } from "../lib/catalog";
import { LOW_SOURCE } from "../data/low";
import type { Cuisine, Recipe } from "../types";

const TIPS: [title: string, text: string][] = [
  ["저염소금 조심하기", "저염소금과 저염간장에는 나트륨 대신 칼륨을 넣은 제품이 많아요. 성분표에 염화칼륨이 있는지 꼭 확인하세요."],
  ["채소는 담갔다가 데치기", "칼륨은 물에 녹아요. 넉넉한 물에 2시간 넘게 담갔다가 끓는 물에 데치고, 데친 물은 버린 뒤 여러 번 헹궈요."],
  ["껍질과 줄기 떼기", "채소의 껍질과 줄기에 칼륨이 많아요. 벗기고 떼어 낸 뒤 잎 위주로 써요."],
  ["국물은 적게, 밥은 흰쌀밥", "찌개나 국은 국물을 남기고, 잡곡밥보다 칼륨이 적은 흰쌀밥을 먹어요."],
];

const amount = (v?: number | null) => (v == null ? "확인 중" : `${v}mg`);
const noteOf = (r: Recipe) => [`나트륨 ${amount(r.nutrition?.[2])}`, `칼륨 ${amount(r.nutrition?.[3])}`];

/** 레시피 목록과 같은 모양으로, low를 적은 메뉴만 모아 보여 준다 */
export function LowList({ cuisine }: { cuisine?: Cuisine }) {
  const used = cuisineKeys.filter((c) => LOW_RECIPES.some((r) => r.cuisine === c));
  const list = cuisine ? LOW_RECIPES.filter((r) => r.cuisine === cuisine) : LOW_RECIPES;
  return (
    <section className="list low">
      <header>
        <h1>{LOW_NAME}</h1>
        <p>드실 수 있는 재료와 양은 사람마다 달라요. 담당 의료진이나 영양사가 알려 준 내용을 먼저 따라 주세요. 나트륨과 칼륨은 1인분 기준이에요.</p>
      </header>
      {used.length > 0 && (
        <nav className="tabs" aria-label="요리 종류">
          <a href={`#${LOW}`} aria-current={!cuisine || undefined}>
            전체 <small>{LOW_RECIPES.length}</small>
          </a>
          {used.map((c) => (
            <a key={c} href={`#${LOW}-${c}`} aria-current={cuisine === c || undefined}>
              {CUISINES[c]} <small>{LOW_RECIPES.filter((r) => r.cuisine === c).length}</small>
            </a>
          ))}
        </nav>
      )}
      {list.length ? <Grid>{list.map((r) => <RecipeCard key={r.id} recipe={r} note={noteOf(r)} />)}</Grid> : <p className="empty">메뉴를 준비하고 있어요.</p>}
      <div className="low-tips">
        <h2>조리할 때 기억할 것</h2>
        <dl>
          {TIPS.map(([title, text]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          메뉴와 영양 수치 참고: {LOW_SOURCE}
          <br />
          조리 요령 참고:{" "}
          <a href="https://www.amc.seoul.kr/asan/mobile/healthinfo/mealtherapy/mealTherapyDetail.do?mtId=95" target="_blank" rel="noreferrer">
            서울아산병원 저칼륨식 안내
          </a>
        </p>
      </div>
    </section>
  );
}
