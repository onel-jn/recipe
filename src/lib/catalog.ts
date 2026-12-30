import { POSTS } from "../data/posts";
import { RECIPES as ALL } from "../data/recipes";
import type { Cuisine, Recipe } from "../types";

/** 사진이 있는 메뉴를 앞에 세운다. 같은 조건끼리는 원래 순서를 지킨다 */
export const photoFirst = (list: Recipe[]) => [...list.filter((r) => r.image), ...list.filter((r) => !r.image)];
export const RECIPES = photoFirst(ALL);

export const CUISINES: Record<Cuisine, string> = { korean: "한식", chinese: "중식", western: "양식", japanese: "일식" };
export const cuisineKeys = Object.keys(CUISINES) as Cuisine[];

export const isCuisine = (key: string): key is Cuisine => key in CUISINES;
export const inCuisine = (c: Cuisine) => RECIPES.filter((r) => r.cuisine === c);
/** 저염저칼륨식 화면은 #low, 종류별로는 #low-korean처럼 쓴다 */
export const LOW = "low";
export const LOW_NAME = "저염저칼륨식";
export const LOW_RECIPES = RECIPES.filter((r) => r.low);
/** 메인, 주사위, 달력에서 추천하는 메뉴. 저염저칼륨식은 따로 화면이 있어 뺀다 */
export const HOME_RECIPES = RECIPES.filter((r) => !r.low);
export const isLow = (key: string) => key === LOW || (key.startsWith(`${LOW}-`) && isCuisine(key.slice(LOW.length + 1)));
export const findRecipe = (id?: string) => RECIPES.find((r) => r.id === id);
export const findPost = (id?: string) => POSTS.find((p) => p.id === id);
