import { useEffect, useRef, useState } from "react";
import { SEASONS } from "../data/seasons";
import { HOME_RECIPES, LOW_NAME, LOW_RECIPES } from "../lib/catalog";
import { today } from "../lib/daily";
import type { Recipe, Season } from "../types";
import { Arrow, Icon } from "./Icons";
import { Scrollbar } from "./Scrollbar";

const GROUPS: [keyof Season, string][] = [
  ["seafood", "해산물"],
  ["vegetable", "채소"],
  ["fruit", "과일"],
];

/** 그 재료를 쓰는 레시피 세 개까지. "버섯"은 새송이버섯처럼 이름 끝이 같은 재료도 찾는다 */
const recipesWith = (list: Recipe[], ingredient?: string) =>
  ingredient ? list.filter((r) => r.ingredients.some(([name]) => name === ingredient || (!name.includes(" ") && name.endsWith(ingredient)))).slice(0, 3) : [];

/** 저염저칼륨식 화면의 달력. 못 먹는 재료를 권하지 않게 메뉴가 있는 재료만 남기고, 이름에 그 재료가 든 메뉴를 앞에 세운다 */
const lowFirst = (food: string) => [...LOW_RECIPES.filter((r) => r.name.includes(food)), ...LOW_RECIPES.filter((r) => !r.name.includes(food))];
const foodsOf = (month: number, key: keyof Season, low?: boolean) =>
  SEASONS[month][key]
    .map(([name, dishes, ingredient]) => ({ name, dishes: low ? "" : dishes, recipes: recipesWith(low ? lowFirst(name) : HOME_RECIPES, ingredient) }))
    .filter((f) => !low || f.recipes.length > 0);

/** 달마다 제철 재료와 그걸로 만들 수 있는 레시피를 보여 주는 달력 */
export function CalendarDialog({ low, onClose }: { low?: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState(today.getMonth());
  const [to, setTo] = useState<"next" | "prev">();

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  const pick = (m: number) => {
    if (m !== month) setTo(m > month ? "next" : "prev");
    setMonth((m + 12) % 12);
    dialog.current!.scrollTop = 0;
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="calendar-title"
      onClose={onClose}
      onClick={(e) => {
        const t = e.target as Element;
        if (t === dialog.current || t.closest("a")) dialog.current!.close();
      }}
    >
      <Scrollbar />
      <div className="calendar-head">
        <h2 id="calendar-title">{month + 1}월 제철 음식</h2>
        <button type="button" aria-label="이전 달" onClick={() => pick(month - 1)}>
          <Icon name="prev" />
        </button>
        <button type="button" aria-label="다음 달" onClick={() => pick(month + 1)}>
          <Icon name="next" />
        </button>
        <button type="button" aria-label="달력 닫기" onClick={() => dialog.current!.close()}>
          <Icon name="close" />
        </button>
      </div>

      <div className="months">
        {SEASONS.map((_, m) => (
          <button key={m} type="button" aria-pressed={m === month} onClick={() => pick(m)}>
            {m + 1}월{m === today.getMonth() && <small>이번 달</small>}
          </button>
        ))}
      </div>

      {low && <p className="season-note">{LOW_NAME} 메뉴에 쓰는 제철 재료만 모았어요.</p>}

      <div className="season-clip">
        <div className="season" key={month} data-to={to}>
          {GROUPS.map(([key, label]) => [key, label, foodsOf(month, key, low)] as const).map(([key, label, foods]) => (
            <section key={key}>
              <h3>{label}</h3>
              {foods.length === 0 && <p>이달에는 맞는 메뉴가 아직 없어요.</p>}
              <ul>
                {foods.map(({ name, dishes, recipes }) => (
                  <li key={name}>
                    <b>{name}</b>
                    {dishes && <p>{dishes}</p>}
                    {recipes.map((r) => (
                      <a key={r.id} href={`#${r.id}`}>
                        {r.name}
                        <Arrow />
                      </a>
                    ))}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}
