import { RecipeCard } from "../components/Cards";
import { PillLink } from "../components/Common";
import { Grid } from "../components/Grid";
import { CUISINES, RECIPES, cuisineKeys, inCuisine } from "../lib/catalog";
import type { Cuisine } from "../types";

export function RecipeList({ cuisine }: { cuisine?: Cuisine }) {
  const list = cuisine ? inCuisine(cuisine) : RECIPES;
  return (
    <section className="list">
      <header>
        <h1>레시피</h1>
        <PillLink to="pantry">재료로 찾기</PillLink>
      </header>
      <nav className="tabs" aria-label="요리 종류">
        <a href="#recipes" aria-current={!cuisine || undefined}>
          전체 <small>{RECIPES.length}</small>
        </a>
        {cuisineKeys.map((c) => (
          <a key={c} href={`#${c}`} aria-current={cuisine === c || undefined}>
            {CUISINES[c]} <small>{inCuisine(c).length}</small>
          </a>
        ))}
      </nav>
      {list.length ? <Grid>{list.map((r) => <RecipeCard key={r.id} recipe={r} />)}</Grid> : <p className="empty">아직 등록한 {CUISINES[cuisine!]} 메뉴가 없어요.</p>}
    </section>
  );
}
