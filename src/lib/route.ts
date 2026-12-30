import { useSyncExternalStore } from "react";

/** 주소의 # 뒤를 화면 이름으로 쓴다. 예: #recipes, #mushroom-risotto */
const read = () => location.hash.slice(1);
const subscribe = (run: () => void) => {
  addEventListener("hashchange", run);
  return () => removeEventListener("hashchange", run);
};
export const useRoute = () => useSyncExternalStore(subscribe, read);
export const go = (key: string) => {
  location.hash = key;
};
