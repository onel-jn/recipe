import { BASICS, PANTRY } from "../data/pantry";
import { INGREDIENT_IMAGES } from "../data/recipes";
import type { Recipe } from "../types";
import { RECIPES } from "./catalog";

const WORDS = new Map(PANTRY.flatMap(([, items]) => items.map(([name, ...words]) => [name, [name, ...words]] as const)));
const isSame = (ingredient: string, word: string) => (word.startsWith("*") ? ingredient.endsWith(word.slice(1)) : ingredient === word);
const covers = (item: string, ingredient: string) => WORDS.get(item)!.some((w) => isSame(ingredient, w));

const imageOf = (name: string) => WORDS.get(name)!.map((w) => INGREDIENT_IMAGES[w]).find(Boolean);

/** 사진이 있는 재료를 앞에 세운다 */
export const PANTRY_GROUPS = PANTRY.map(([group, items]) => {
  const list = items.map(([name]) => ({ name, image: imageOf(name) }));
  return { group, items: [...list.filter((i) => i.image), ...list.filter((i) => !i.image)] };
});

/** 기본 양념과 레시피 안에서 직접 만드는 소스를 뺀 재료 */
const mainOf = (r: Recipe) => {
  // "아이올리 소스"처럼 묶음 이름과 같고 다른 묶음에 들어가는 재료는 직접 만드는 소스다
  const made = r.ingredients.filter(([name, , group]) => name !== group && r.ingredients.some((i) => i[2] === name)).map((i) => i[0]);
  return [...new Set(r.ingredients.map((i) => i[0]))].filter((n) => !BASICS.includes(n) && !made.includes(n));
};

export interface PantryHit {
  recipe: Recipe;
  have: string[];
  need: string[];
}

/** 고른 재료가 많이 겹치는 메뉴부터. 같으면 사진이 있는 메뉴, 더 살 것이 적은 메뉴 순 */
export function cookableWith(picked: string[]): PantryHit[] {
  return RECIPES.map((recipe) => {
      const main = mainOf(recipe);
      return {
        recipe,
        have: picked.filter((p) => main.some((n) => covers(p, n))),
        need: main.filter((n) => !picked.some((p) => covers(p, n))),
      };
    })
    .filter((h) => h.have.length > 0)
    .sort((a, b) => b.have.length - a.have.length || Number(!!b.recipe.image) - Number(!!a.recipe.image) || a.need.length - b.need.length);
}
