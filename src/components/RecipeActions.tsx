import { useEffect, useState } from "react";
import { copy } from "../lib/clipboard";
import { shoppingList } from "../lib/shopping";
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
export function ShareButton({ title, url }: { title: string; url: string }) {
  const [notice, tell] = useNotice();
  const share = async () => {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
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

/** 요리하는 동안 휴대폰 화면이 꺼지지 않게 한다. 다른 화면으로 가면 저절로 풀린다 */
export function KeepAwake() {
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!on) return;
    let lock: WakeLockSentinel | undefined;
    let left = false;
    const hold = async () => {
      if (document.visibilityState !== "visible" || (lock && !lock.released)) return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (left) lock.release();
      } catch {
        if (left) return;
        setOn(false);
        setFailed(true);
      }
    };
    hold();
    // 다른 앱에 다녀오면 풀려 있으므로 다시 켠다
    document.addEventListener("visibilitychange", hold);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", hold);
      lock?.release();
    };
  }, [on]);

  if (!("wakeLock" in navigator) || !matchMedia("(pointer: coarse)").matches) return null;
  return (
    <button type="button" className="action" aria-pressed={on} onClick={() => { setFailed(false); setOn(!on); }}>
      <Icon name={on ? "check" : "sun"} />
      <span role="status">{failed ? "지금은 켤 수 없어요" : on ? "화면 켜 두는 중" : "화면 켜 두기"}</span>
    </button>
  );
}
