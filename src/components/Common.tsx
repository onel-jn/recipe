import type { ReactNode } from "react";
import { Arrow } from "./Icons";

export const PillLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <a className="pill" href={`#${to}`}>
    <span>{children}</span>
    <Arrow />
  </a>
);

export const Crumb = ({ to, children }: { to: string; children: ReactNode }) => (
  <p className="crumb">
    <a href={`#${to}`}>{children}</a>
  </p>
);

/** 진열 첫 칸에 놓는 제목 */
export const TitleCell = ({ title, to }: { title: string; to: string }) => (
  <div className="title-cell">
    <h2>{title}</h2>
    <PillLink to={to}>모두 보기</PillLink>
  </div>
);

export const PantryLink = () => (
  <a className="pantry-link" href="#pantry">
    집에 있는 재료로 메뉴 찾기
    <Arrow />
  </a>
);
