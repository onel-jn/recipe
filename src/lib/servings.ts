import type { Ingredient, Recipe } from "../types";

/** 늘리고 줄일 수 있는 단위. cm, 분, 배처럼 양이 아닌 숫자는 건드리지 않는다 */
const UNITS = "인분|큰술|작은술|숟갈|스푼|공기|마리|조각|토막|줄기|뿌리|컵|개|장|줄|쪽|알|잎|줌|캔|kg|ml|g|L";
const NUM = "\\d+/\\d+|\\d+(?:\\.\\d+)?½?|½";
const AMOUNT = new RegExp(`(${NUM})(?:~(${NUM}))?(\\s?)(${UNITS})`, "g");

const FRACTIONS: [value: number, small: string, mixed: string][] = [
  [1 / 8, "1/8", "⅛"], [1 / 6, "1/6", "⅙"], [1 / 4, "1/4", "¼"], [1 / 3, "1/3", "⅓"], [3 / 8, "3/8", "⅜"], [1 / 2, "1/2", "½"],
  [5 / 8, "5/8", "⅝"], [2 / 3, "2/3", "⅔"], [3 / 4, "3/4", "¾"], [5 / 6, "5/6", "⅚"], [7 / 8, "7/8", "⅞"],
];

const parse = (s: string) => {
  if (s.includes("/")) {
    const [a, b] = s.split("/").map(Number);
    return a / b;
  }
  return Number(s.replace("½", "") || 0) + (s.includes("½") ? 0.5 : 0);
};

function format(n: number, unit: string) {
  // 무게와 부피는 소수로, 큰술이나 개수는 1/2처럼 분수로 적는다
  if (/^(kg|ml|g|L)$/.test(unit)) return String(n >= 20 ? Math.round(n) : Math.round(n * 10) / 10);
  const whole = Math.floor(n + 0.01);
  const rest = n - whole;
  if (Math.abs(rest) < 0.02) return String(whole);
  const near = FRACTIONS.find(([v]) => Math.abs(v - rest) < 0.02);
  if (near) return whole ? `${whole}${near[2]}` : near[1];
  return String(Math.round(n * 10) / 10);
}

/** 분량 글자 속의 숫자만 바꾼다. "흰 부분 1토막"은 두 배면 "흰 부분 2토막" */
export function scaleAmount(text: string, by: number) {
  if (by === 1) return text;
  return text.replace(AMOUNT, (whole, a: string, b: string | undefined, space: string, unit: string, at: number) =>
    // "인분당"은 한 사람 몫을 말하므로 그대로 둔다
    text.slice(at + whole.length).startsWith("당") ? whole : `${format(parse(a) * by, unit)}${b ? `~${format(parse(b) * by, unit)}` : ""}${space}${unit}`,
  );
}

export const scaleIngredients = (list: Ingredient[], by: number) => list.map(([name, amount, group]): Ingredient => [name, scaleAmount(amount, by), group]);

const hasNumber = (amount: string) => scaleAmount(amount, 2) !== amount;

/** 숫자로 적은 재료가 세 가지는 있어야 조절하는 뜻이 있다 */
export const canScale = (r: Recipe) => r.ingredients.filter(([, amount]) => hasNumber(amount)).length >= 3;

/** 1~6인분. 김치나 피클처럼 많이 만들어 두는 메뉴는 2인분씩 늘려 기준 인분까지 고른다 */
const servingCounts = (base: number) => (base <= 6 ? [1, 2, 3, 4, 5, 6] : [...new Set([2, 4, 6, 8, 10, base])].sort((a, b) => a - b));

/** 고를 수 있는 분량. 기준 인분을 적은 레시피는 인분으로, 아니면 배수로 보여 준다 */
export const servingOptions = (r: Recipe): { by: number; label: string }[] =>
  r.servings
    ? servingCounts(r.servings).map((n) => ({ by: n / r.servings!, label: `${n}인분` }))
    : [
        { by: 0.5, label: "절반" },
        { by: 1, label: "기준 분량" },
        { by: 2, label: "2배" },
        { by: 3, label: "3배" },
        { by: 4, label: "4배" },
      ];
