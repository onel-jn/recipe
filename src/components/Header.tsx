import { useRef } from "react";
import { LOW, LOW_NAME } from "../lib/catalog";
import { Dice } from "./Dice";
import { Icon } from "./Icons";

interface Props {
  tab?: "recipes" | "blog" | "low";
  query: string;
  onSearch: (value: string) => void;
  onDice: () => void;
  onCalendar: () => void;
}

export function Header({ tab, query, onSearch, onDice, onCalendar }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <header className="header">
      <a className="logo" href="#home">
        Recipe
      </a>
      <nav aria-label="주요 메뉴">
        <a href="#recipes" aria-current={tab === "recipes" || undefined}>
          레시피
        </a>
        <a href="#blog" aria-current={tab === "blog" || undefined}>
          블로그
        </a>
        <a href={`#${LOW}`} aria-current={tab === "low" || undefined}>
          {LOW_NAME}
        </a>
      </nav>
      <div className="tools">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch(query);
            input.current?.blur();
          }}
        >
          <Icon name="search" />
          <input
            id="q"
            ref={input}
            type="search"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            autoComplete="off"
            enterKeyHint="search"
            aria-label="메뉴, 재료, 글 검색"
            placeholder="검색"
          />
        </form>
        <button className="icon-button" type="button" aria-label="아무 메뉴나 골라 보기" aria-haspopup="dialog" title="아무거나 골라 줘" onClick={onDice}>
          <Dice />
        </button>
        <button className="icon-button calendar-button" type="button" aria-label="제철 음식 달력 열기" aria-haspopup="dialog" onClick={onCalendar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
            <path d="M3.5 10H20.5M8 2.750V6.500M16 2.750V6.500" />
            <circle cx="15.750" cy="15.250" r="1.750" />
          </svg>
        </button>
      </div>
    </header>
  );
}
