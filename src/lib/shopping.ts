import type { Recipe } from "../types";
import { scaleIngredients } from "./servings";
import { shareUrl } from "./site";

/** 사지 않아도 되는 재료 */
const AT_HOME = ["물", "면수"];

/** "얇게 썬 것", "통째로"처럼 손질하는 방법은 장볼 때 필요 없다 */
const PREP = /(썬|다진|절인) 것$|통째로$/;

/** 재료를 한 줄씩 적은 장보기 목록. 여러 번 쓰는 재료는 한 줄로 합친다 */
export function shoppingList(r: Recipe, by = 1, label = "") {
  const items = new Map<string, string[]>();
  for (const [name, amount] of scaleIngredients(r.ingredients, by)) {
    if (AT_HOME.includes(name)) continue;
    const amounts = items.get(name) ?? [];
    // "약간"처럼 숫자가 없는 말은 한 번만, "1큰술"처럼 숫자가 있으면 모두 적는다
    if (amount && !PREP.test(amount) && (/\d/.test(amount) || !amounts.includes(amount))) amounts.push(amount);
    items.set(name, amounts);
  }
  const lines = [...items].map(([name, a]) => `- ${name}${a.length ? ` (${a.join(" + ")})` : ""}`);
  return [`[${r.name}${label && ` ${label}`} 장보기]`, ...lines, "", shareUrl(r.id)].join("\n");
}
