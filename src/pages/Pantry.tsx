import { useEffect, useMemo, useRef, useState } from "react";
import { Arrow, Icon } from "../components/Icons";
import { Scrollbar } from "../components/Scrollbar";
import { Slot } from "../components/Slot";
import { PANTRY_GROUPS, cookableWith } from "../lib/pantry";

/** 레시피를 보고 돌아와도 고른 재료가 남아 있게 한다. 사이트를 닫으면 사라진다 */
let kept: string[] = [];

const NEED = 3;
const needText = (need: string[]) => (need.length > NEED ? `${need.slice(0, NEED).join(", ")} 외 ${need.length - NEED}개` : need.join(", "));

/** 집에 있는 재료를 누르면 많이 겹치는 메뉴부터 보여 준다 */
export function Pantry() {
  const [picked, setPicked] = useState(kept);
  const hits = useMemo(() => cookableWith(picked), [picked]);
  const results = useRef<HTMLElement>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    kept = picked;
  }, [picked]);

  // 휴대폰에서 결과가 화면에 들어오면 아래 버튼을 감춘다
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setReached(e.isIntersecting), { rootMargin: "0px 0px -120px" });
    watch.observe(results.current!);
    return () => watch.disconnect();
  }, []);

  const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  return (
    <div className="pantry">
      <section className="pick">
        <header>
          <h1>재료로 찾기</h1>
          <p>집에 있는 재료를 눌러 보세요. 소금, 간장, 마늘, 대파 같은 기본 재료는 있다고 보고 찾아요.</p>
        </header>
        {PANTRY_GROUPS.map(({ group, items }) => (
          <div key={group}>
            <h2>{group}</h2>
            <ul>
              {items.map(({ name, image }) => (
                <li key={name}>
                  <button type="button" aria-pressed={picked.includes(name)} onClick={() => toggle(name)}>
                    <Slot name={name} src={image} />
                    <i className="mark">
                      <Icon name="check" />
                    </i>
                    <b>{name}</b>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="cookable" ref={results}>
        <div className="stick">
          <Scrollbar />
          <header>
            <h2 role="status">{picked.length ? `메뉴 ${hits.length}개` : "만들 수 있는 메뉴"}</h2>
            {picked.length > 0 && (
              <button type="button" onClick={() => setPicked([])}>
                모두 지우기
              </button>
            )}
          </header>
          {!picked.length && <p className="empty">재료를 고르면 많이 겹치는 메뉴부터 여기에 나와요.</p>}
          {picked.length > 0 && !hits.length && <p className="empty">이 재료를 쓰는 메뉴가 아직 없어요. 다른 재료도 함께 골라 보세요.</p>}
          {hits.map(({ recipe: r, have, need }) => (
            <a key={r.id} href={`#${r.id}`}>
              <Slot name={r.name} src={r.image} />
              <div>
                <h3>{r.name}</h3>
                <p>
                  <b>{have.join(", ")}</b> 있어요
                </p>
                <p>{need.length ? `더 필요한 재료: ${needText(need)}` : "주재료가 모두 있어요"}</p>
              </div>
              <Arrow />
            </a>
          ))}
        </div>
      </section>

      {hits.length > 0 && !reached && (
        <button type="button" className="to-results" onClick={() => results.current!.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
          메뉴 {hits.length}개 보기
        </button>
      )}
    </div>
  );
}
