import { useEffect, useRef, useState } from "react";
import { CUISINES, RECIPES } from "../lib/catalog";
import { Dice } from "./Dice";
import { Arrow, Icon } from "./Icons";

const TURNS = 15;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const anyOf = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** 사진이 있는 메뉴가 휘리릭 넘어가다가 하나에 멈춘다 */
export function RandomDialog({ except, onClose }: { except?: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [menus] = useState(() => RECIPES.filter((r) => r.image && r.id !== except));
  const [shown, setShown] = useState<(typeof menus)[number]>();
  const [rolling, setRolling] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  useEffect(() => {
    let off = false;
    const roll = async () => {
      setRolling(true);
      const result = anyOf(menus.filter((m) => m !== shown));
      const photo = (id: string) => dialog.current?.querySelector<HTMLImageElement>(`[data-id="${id}"]`);
      // 결과 사진이 준비된 뒤에 굴리기 시작한다. 너무 오래 걸리면 그냥 시작한다
      await Promise.race([photo(result.id)?.decode().catch(() => {}), wait(2500)]);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        let last = shown;
        for (let i = 0; i < TURNS && !off; i++) {
          const ready = menus.filter((m) => m !== last && m !== result && photo(m.id)?.complete);
          if (ready.length) setShown((last = anyOf(ready)));
          await wait(60 + (i / TURNS) ** 3 * 260); // 갈수록 느려진다
        }
      }
      if (off) return;
      setShown(result);
      setRolling(false);
    };
    roll();
    return () => {
      off = true;
    };
  }, [count]);

  return (
    <dialog
      ref={dialog}
      className="random"
      aria-label="아무거나 골라 줘"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current!.close();
      }}
    >
      <div className="random-head">
        <h2>오늘은 이거 어때요?</h2>
        <button type="button" aria-label="닫기" onClick={() => dialog.current!.close()}>
          <Icon name="close" />
        </button>
      </div>
      <a href={`#${shown?.id ?? ""}`} inert={rolling} tabIndex={-1} aria-hidden="true">
        <div className="slot">
          {menus.map((m) => (
            <img key={m.id} data-id={m.id} src={m.image} alt="" hidden={m !== shown} />
          ))}
        </div>
      </a>
      <div className={rolling ? "random-name rolling" : "random-name"} aria-live="polite" aria-busy={rolling}>
        <h3>{shown?.name ?? "고르는 중"}</h3>
        <p>{shown ? (shown.kind ?? CUISINES[shown.cuisine]) : "잠깐만요"}</p>
      </div>
      <div className="random-foot">
        <button type="button" disabled={rolling} onClick={() => setCount(count + 1)}>
          <Dice rolling={rolling} />
          다시 굴리기
        </button>
        <a href={`#${shown?.id ?? ""}`} inert={rolling}>
          레시피 보기
          <Arrow />
        </a>
      </div>
    </dialog>
  );
}
