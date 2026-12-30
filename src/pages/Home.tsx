import { BlogFeature } from "../components/BlogFeature";
import { RecipeCard } from "../components/Cards";
import { PantryLink, PillLink, TitleCell } from "../components/Common";
import { Grid } from "../components/Grid";
import { Slot } from "../components/Slot";
import { CUISINES, cuisineKeys } from "../lib/catalog";
import { WEEK, menuOf, picksOf, today } from "../lib/daily";

export function Home() {
  const menu = menuOf(today);
  return (
    <>
      <section className="today">
        <a href={`#${menu.id}`} aria-label={`${menu.name} 레시피 보기`}>
          <Slot name={menu.name} src={menu.image} eager />
        </a>
        <div>
          <p>
            {today.getMonth() + 1}월 {today.getDate()}일 {WEEK[today.getDay()]}요일의 추천
          </p>
          <div>
            <h1>{menu.name}</h1>
            <p className="say">{menu.intro}</p>
          </div>
          <PillLink to={menu.id}>레시피 보기</PillLink>
        </div>
      </section>

      <PantryLink />

      {cuisineKeys.map((c) => [c, picksOf(c, today, 7)] as const).filter(([, picks]) => picks.length > 0).map(([c, picks]) => (
        <section className="shelf" key={c}>
          <Grid className="by-cuisine">
            {[<TitleCell key={c} title={CUISINES[c]} to={c} />, ...picks.map((r) => <RecipeCard key={r.id} recipe={r} />)]}
          </Grid>
        </section>
      ))}

      <BlogFeature />
    </>
  );
}
