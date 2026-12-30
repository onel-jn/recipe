import { useSyncExternalStore } from "react";

/** 주소의 # 뒤를 화면 이름으로 쓴다. 예: #recipes, #mushroom-risotto */
const shared = document.querySelector<HTMLMetaElement>('meta[name="page"]');
/** 공유 주소(r/레시피/)로 들어오면 그 레시피 화면으로 이어 준다 */
if (shared && !location.hash) history.replaceState(null, "", `${document.baseURI}#${shared.content}`);

const read = () => location.hash.slice(1);
const subscribe = (run: () => void) => {
  addEventListener("hashchange", run);
  return () => removeEventListener("hashchange", run);
};
export const useRoute = () => useSyncExternalStore(subscribe, read);
export const go = (key: string) => {
  location.hash = key;
};
