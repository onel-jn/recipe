import { RecipeCard } from "../components/Cards";
import { PillLink, TitleCell } from "../components/Common";
import { Grid } from "../components/Grid";
import { Arrow } from "../components/Icons";
import { Slot } from "../components/Slot";
import { POSTS } from "../data/posts";
import { CUISINES, cuisineKeys, inCuisine } from "../lib/catalog";
import { WEEK, menuOf, picksOf, today } from "../lib/daily";

export function Home() {
  const menu = menuOf(today);
  return (
    <>
      <section className="today">
        <a href={`#${menu.id}`} aria-label={`${menu.name} 레시피 보기`}>
          <Slot name={menu.name} src={menu.image} />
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

      {cuisineKeys.filter((c) => inCuisine(c).length > 0).map((c) => (
        <section className="shelf" key={c}>
          <Grid>
            {[<TitleCell key={c} title={CUISINES[c]} to={c} />, ...picksOf(c, today, 11).map((r) => <RecipeCard key={r.id} recipe={r} />)]}
          </Grid>
        </section>
      ))}

      <section className="blog-dark">
        <TitleCell title="블로그" to="blog" />
        <div>
          {POSTS.map((p) => (
            <a key={p.id} href={`#${p.id}`}>
              <small>{p.category}</small>
              <h3>{p.title}</h3>
              <Arrow />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
