import { useState } from "react";
import { RecipeCard } from "../components/Cards";
import { Crumb, PillLink } from "../components/Common";
import { Grid } from "../components/Grid";
import { Arrow } from "../components/Icons";
import { KeepAwake, ServingStepper, ShareButton, ShoppingButton } from "../components/RecipeActions";
import { Slot } from "../components/Slot";
import { INGREDIENT_IMAGES } from "../data/recipes";
import { CUISINES, LOW, LOW_NAME, LOW_RECIPES, RECIPES, findPost, photoFirst } from "../lib/catalog";
import { dayNumber, today } from "../lib/daily";
import { canScale, scaleAmount, scaleIngredients, servingOptions } from "../lib/servings";
import { shareUrl } from "../lib/site";
import type { Recipe, Step } from "../types";

const NUTRIENTS = [["열량", "kcal"], ["단백질", "g"], ["나트륨", "mg"], ["칼륨", "mg"], ["인", "mg"]] as const;

const Steps = ({ steps }: { steps: Step[] }) => (
  <ol>
    {steps.map((step, i) => {
      const [text, image] = typeof step === "string" ? [step] : step;
      return (
        <li key={i} className={image ? "with-photo" : undefined}>
          <span>{i + 1}</span>
          <p>{text}</p>
          {image && <Slot name={`${i + 1}번 과정`} src={image} />}
        </li>
      );
    })}
  </ol>
);

/** 사진이 있는 메뉴, 같은 종류 순으로 네 개. 날마다 순서가 바뀐다 */
function othersOf(recipe: Recipe) {
  if (recipe.low) {
    // 저염저칼륨식을 보던 사람에게는 같은 식단의 메뉴만 권한다
    const at = LOW_RECIPES.indexOf(recipe) + 1;
    return [...LOW_RECIPES.slice(at), ...LOW_RECIPES.slice(0, at - 1)].slice(0, 4);
  }
  const same = RECIPES.filter((r) => r !== recipe && r.cuisine === recipe.cuisine);
  const rest = RECIPES.filter((r) => r.cuisine !== recipe.cuisine);
  const from = same.length ? dayNumber(today) % same.length : 0;
  return photoFirst([...same.slice(from), ...same.slice(0, from), ...rest]).slice(0, 4);
}

export function RecipeDetail({ recipe: r, onSearch }: { recipe: Recipe; onSearch: (q: string) => void }) {
  const post = findPost(r.post);
  const options = servingOptions(r);
  const [at, setAt] = useState(() => options.findIndex((o) => o.by === 1));
  const { by, label } = options[at];
  const ingredients = scaleIngredients(r.ingredients, by);
  const groups = [...new Set(r.ingredients.map((i) => i[2] ?? ""))];
  return (
    <>
      <article className="recipe">
        <div className="recipe-photo">
          <Slot name={r.name} src={r.image} eager />
        </div>

        <div className="recipe-head">
          <div className="title">
            <div className="with-action">
              {r.low ? <Crumb to={LOW}>{LOW_NAME}</Crumb> : <Crumb to={r.cuisine}>{CUISINES[r.cuisine]}</Crumb>}
              <ShareButton title={`${r.name} 레시피`} url={shareUrl(r.id)} />
            </div>
            <div>
              <h1>{r.name}</h1>
              {r.full && <p className="full">{r.full}</p>}
            </div>
          </div>
          <div className="intro">
            <p>{r.intro}</p>
            {r.tip && <p className="tip">{r.tip}</p>}
          </div>
          {r.spec && (
            <dl className="spec">
              {r.spec.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{label === "분량" ? scaleAmount(value, by) : value}</dd>
                </div>
              ))}
            </dl>
          )}
          {r.nutrition && (
            <div className="nutrition">
              <h2>1인분 영양</h2>
              <dl>
                {NUTRIENTS.map(([name, unit], i) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{r.nutrition![i] == null ? <small>확인 중</small> : <>{r.nutrition![i]}<small>{unit}</small></>}</dd>
                  </div>
                ))}
              </dl>
              {r.source && <p>메뉴와 영양 수치 참고: {r.source}</p>}
            </div>
          )}
          {post && (
            <a className="related-post" href={`#${post.id}`}>
              <span>
                <small>함께 읽을 글</small>
                {post.title}
              </span>
              <Arrow />
            </a>
          )}
        </div>

        <div className="ingredients">
          <div className="with-action">
            <h2>재료</h2>
            <ShoppingButton recipe={r} by={by} label={by === 1 ? "" : label} />
          </div>
          {canScale(r) && <ServingStepper labels={options.map((o) => o.label)} at={at} onChange={setAt} />}
          {by !== 1 && <p className="servings-note">재료의 양만 바뀌고 만드는 법은 그대로예요. {r.low ? "한 사람이 먹는 양은 1인분을 지켜 주세요." : "간은 맛을 보며 맞추고, 익히는 시간도 양에 맞게 살펴 주세요."}</p>}
          {groups.map((g) => (
            <div key={g}>
              {g && <h3>{g}</h3>}
              <ul>
                {ingredients.filter((i) => (i[2] ?? "") === g).map(([name, amount]) => (
                  <li key={name}>
                    <button type="button" title={`${name} 들어가는 메뉴 찾기`} onClick={() => onSearch(name)}>
                      <Slot name={name} src={INGREDIENT_IMAGES[name]} />
                      <b>{name}</b>
                      <i key={amount}>{amount}</i>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="method">
          <div className="with-action">
            <h2>만드는 법</h2>
            <KeepAwake />
          </div>
          <Steps steps={r.steps} />
          {r.more && (
            <>
              <h2>{r.more.title}</h2>
              <Steps steps={r.more.steps} />
            </>
          )}
          {r.tips && (
            <>
              <h2>맛있게 만드는 팁</h2>
              <dl className="tips">
                {r.tips.map(([topic, text]) => (
                  <div key={topic}>
                    <dt>{topic}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </article>

      <section className="shelf">
        <div className="band">
          <h2>다른 메뉴</h2>
          <PillLink to={r.low ? LOW : "recipes"}>모두 보기</PillLink>
        </div>
        <Grid>{othersOf(r).map((x) => <RecipeCard key={x.id} recipe={x} />)}</Grid>
      </section>
    </>
  );
}
