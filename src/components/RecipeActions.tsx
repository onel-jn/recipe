import { useEffect, useState } from "react";
import { copy } from "../lib/clipboard";
import { shoppingList } from "../lib/shopping";
import { shareUrl } from "../lib/site";
import type { Recipe } from "../types";
import { Icon } from "./Icons";

/** 누르면 잠깐 결과를 알려 주고 원래 글자로 돌아온다 */
function useNotice() {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2000);
    return () => clearTimeout(timer);
  }, [notice]);
  return [notice, (ok: boolean, done: string) => setNotice(ok ? done : "복사하지 못했어요")] as const;
}

/** 휴대폰에서는 공유 창을 열고, PC에서는 링크를 복사한다 */
export function ShareButton({ recipe: r }: { recipe: Recipe }) {
  const [notice, tell] = useNotice();
  const share = async () => {
    const url = shareUrl(r.id);
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: `${r.name} 레시피`, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // 공유 창을 그냥 닫음
      }
    }
    tell(await copy(url), "링크를 복사했어요");
  };
  return (
    <button type="button" className="action" onClick={share}>
      <Icon name="share" />
      <span role="status">{notice || "공유"}</span>
    </button>
  );
}

export function ShoppingButton({ recipe, by, label }: { recipe: Recipe; by: number; label: string }) {
  const [notice, tell] = useNotice();
  return (
    <button type="button" className="action" onClick={async () => tell(await copy(shoppingList(recipe, by, label)), "목록을 복사했어요")}>
      <Icon name={notice ? "check" : "copy"} />
      <span role="status">{notice || "장보기 목록 복사"}</span>
    </button>
  );
}

/** 분량을 한 단계씩 줄이고 늘린다 */
export function ServingStepper({ labels, at, onChange }: { labels: string[]; at: number; onChange: (at: number) => void }) {
  return (
    <div className="servings">
      <span id="servings">분량</span>
      <div role="group" aria-labelledby="servings">
        <button type="button" aria-label="분량 줄이기" disabled={at === 0} onClick={() => onChange(at - 1)}>
          <Icon name="minus" />
        </button>
        <output>{labels[at]}</output>
        <button type="button" aria-label="분량 늘리기" disabled={at === labels.length - 1} onClick={() => onChange(at + 1)}>
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}
