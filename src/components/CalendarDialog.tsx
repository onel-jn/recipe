import { useEffect, useRef, useState } from "react";
import { WEEK, dayNumber, menuOf, today } from "../lib/daily";
import { Icon } from "./Icons";
import { Slot } from "./Slot";

export function CalendarDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    d.querySelector(".now")?.scrollIntoView({ block: "center" });
  }, []);

  const y = month.getFullYear();
  const m = month.getMonth();
  const days = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1));
  const move = (by: number) => {
    setMonth(new Date(y, m + by, 1));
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
      <div className="calendar-head">
        <h2 id="calendar-title">
          {y}년 {m + 1}월
        </h2>
        <button type="button" aria-label="이전 달" onClick={() => move(-1)}>
          <Icon name="prev" />
        </button>
        <button type="button" aria-label="다음 달" onClick={() => move(1)}>
          <Icon name="next" />
        </button>
        <button type="button" aria-label="달력 닫기" onClick={() => dialog.current!.close()}>
          <Icon name="close" />
        </button>
      </div>
      <div className="days">
        {WEEK.map((d) => (
          <b key={d}>{d}</b>
        ))}
        {days.map((date, i) => {
          const menu = menuOf(date);
          const now = dayNumber(date) === dayNumber(today);
          const day = date.getDay();
          const names = [now && "now", i === 0 && "first", day === 0 && "sun", day === 6 && "sat"].filter(Boolean).join(" ");
          return (
            <a key={dayNumber(date)} href={`#${menu.id}`} className={names || undefined} aria-current={now ? "date" : undefined} style={i === 0 ? { gridColumnStart: day + 1 } : undefined}>
              <i>{i + 1}</i>
              <small>{WEEK[day]}</small>
              <Slot name={menu.name} src={menu.image} bare />
              <span>{menu.name}</span>
            </a>
          );
        })}
      </div>
    </dialog>
  );
}
