import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { findRecipe } from "./catalog";

/** 주소의 # 뒤를 화면 이름으로 쓴다. 예: #recipes, #mushroom-risotto */
const shared = document.querySelector<HTMLMetaElement>('meta[name="page"]');
/** 공유 주소(r/레시피/)로 들어오면 그 레시피 화면으로 이어 준다 */
if (shared && !location.hash) history.replaceState(null, "", `${document.baseURI}#${shared.content}`);

const read = () => location.hash.slice(1);

/* ── 사진이 이어지며 열리기 ──
   목록의 음식 사진과 레시피의 큰 사진에 같은 이름을 붙이면 브라우저가 둘 사이를 이어서 움직인다 */
let tapped: HTMLElement | null = null;
let swiped = false;
addEventListener("click", (e) => {
  const link = (e.target as Element).closest("a");
  tapped = link?.querySelector<HTMLElement>(".slot") ?? link?.closest("dialog")?.querySelector<HTMLElement>(".slot") ?? null;
}, true);
// 손가락으로 밀어 뒤로 가면 브라우저가 이미 움직임을 보여 주므로 겹치지 않게 한다
addEventListener("popstate", (e) => { swiped = !!e.hasUAVisualTransition; });

const visible = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 80 && r.top < innerHeight;
};
const bigPhoto = () => document.querySelector<HTMLElement>(".recipe-photo .slot");
const cardPhoto = (id: string) => [...document.querySelectorAll<HTMLElement>(`main a[href="#${CSS.escape(id)}"] .slot`)].find(visible) ?? null;

let current = read();
function change(run: () => void) {
  const from = current;
  const to = read();
  current = to;
  const opening = !!findRecipe(to);
  const closing = !opening && !!findRecipe(from);
  const old = opening ? (tapped?.isConnected ? tapped : cardPhoto(to)) : closing ? bigPhoto() : null;
  tapped = null;
  const skip = swiped || !old || !visible(old) || document.activeElement?.id === "q" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  swiped = false;
  if (skip || !document.startViewTransition) return run();

  old.style.viewTransitionName = "dish";
  let next: HTMLElement | null = null;
  const motion = document.startViewTransition(async () => {
    old.style.viewTransitionName = "";
    flushSync(run);
    next = opening ? bigPhoto() : cardPhoto(from);
    if (!next || !visible(next)) return;
    next.style.viewTransitionName = "dish";
    const img = next.querySelector("img");
    if (img) await Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 200))]);
  });
  motion.ready.catch(() => {});
  motion.finished.finally(() => {
    old.style.viewTransitionName = "";
    if (next) next.style.viewTransitionName = "";
  });
}

const subscribe = (run: () => void) => {
  const onChange = () => change(run);
  addEventListener("hashchange", onChange);
  return () => removeEventListener("hashchange", onChange);
};
export const useRoute = () => useSyncExternalStore(subscribe, read);
export const go = (key: string) => {
  location.hash = key;
};
