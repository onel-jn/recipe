import { type PointerEvent, useEffect, useLayoutEffect, useRef } from "react";

/** 내용 위에 겹쳐 뜨는 얇은 스크롤바. 스크롤되는 상자의 첫 자식으로 넣는다. 모양은 _scrollbar.scss */
export function Scrollbar() {
  const thumb = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; top: number } | null>(null);

  const box = () => thumb.current!.parentElement!.parentElement!;
  const measure = () => {
    const { scrollTop, scrollHeight, clientHeight } = box();
    const size = Math.max(36, (clientHeight * clientHeight) / scrollHeight);
    return { scrollTop, room: clientHeight - size, hidden: scrollHeight - clientHeight, size };
  };
  const draw = () => {
    const { scrollTop, room, hidden, size } = measure();
    const el = thumb.current!;
    el.hidden = hidden < 2;
    el.style.height = `${size}px`;
    el.style.transform = `translateY(${hidden > 0 ? (scrollTop / hidden) * room : 0}px)`;
  };

  useLayoutEffect(draw);
  useEffect(() => {
    const el = box();
    const resized = new ResizeObserver(draw);
    resized.observe(el);
    el.addEventListener("scroll", draw, { passive: true });
    return () => {
      resized.disconnect();
      el.removeEventListener("scroll", draw);
    };
  }, []);

  const start = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, top: box().scrollTop };
  };
  const move = (e: PointerEvent) => {
    if (!drag.current) return;
    const { room, hidden } = measure();
    box().scrollTop = drag.current.top + ((e.clientY - drag.current.y) * hidden) / room;
  };
  const stop = () => {
    drag.current = null;
  };

  return (
    <div className="scrollbar" aria-hidden="true">
      <div ref={thumb} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
    </div>
  );
}
