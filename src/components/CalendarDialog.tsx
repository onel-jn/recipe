import { useEffect, useRef, useState } from "react";
import { SEASONS } from "../data/seasons";
import { RECIPES } from "../lib/catalog";
import { today } from "../lib/daily";
import type { Season } from "../types";
import { Arrow, Icon } from "./Icons";
import { Scrollbar } from "./Scrollbar";

const GROUPS: [keyof Season, string][] = [
  ["seafood", "해산물"],
  ["vegetable", "채소"],
  ["fruit", "과일"],
];

/** 그 재료를 쓰는 레시피 세 개까지. "버섯"은 새송이버섯처럼 이름 끝이 같은 재료도 찾는다 */
const recipesWith = (ingredient?: string) =>
  ingredient ? RECIPES.filter((r) => r.ingredients.some(([name]) => name === ingredient || (!name.includes(" ") && name.endsWith(ingredient)))).slice(0, 3) : [];

/** 달마다 제철 재료와 그걸로 만들 수 있는 레시피를 보여 주는 달력 */
export function CalendarDialog({ onClose }: { onClose: () => void }) {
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

      <div className="season-clip">
        <div className="season" key={month} data-to={to}>
          {GROUPS.map(([key, label]) => (
            <section key={key}>
              <h3>{label}</h3>
              <ul>
                {SEASONS[month][key].map(([name, dishes, ingredient]) => (
                  <li key={name}>
                    <b>{name}</b>
                    <p>{dishes}</p>
                    {recipesWith(ingredient).map((r) => (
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
