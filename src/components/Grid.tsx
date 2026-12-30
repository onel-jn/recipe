import { Children, type ReactNode } from "react";

/** 선으로 나눈 칸. 넓은 화면은 4칸, 좁은 화면은 2칸이고 남는 자리는 빈칸으로 채운다 */
export function Grid({ children, className = "" }: { children: ReactNode; className?: string }) {
  const count = Children.toArray(children).length;
  const empty = (4 - (count % 4)) % 4;
  return (
    <div className={`grid ${className}`}>
      {children}
      {Array.from({ length: empty }, (_, i) => (
        <div key={`empty-${i}`} className={i >= count % 2 ? "wide-only" : undefined} />
      ))}
    </div>
  );
}
