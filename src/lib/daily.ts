import { FEATURED } from "../data/featured";
import type { Cuisine, Recipe } from "../types";
import { HOME_RECIPES, cuisineKeys, findRecipe, photoFirst } from "./catalog";

export const WEEK = [..."일월화수목금토"];
export const today = new Date();

export const dayNumber = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

const inHome = (c: Cuisine) => HOME_RECIPES.filter((r) => r.cuisine === c);

// 종류를 번갈아 세운 순서. 사진이 있는 메뉴만 추천한다
const turns: Recipe[] = [];
for (let i = 0; turns.length < HOME_RECIPES.length; i++)
  for (const c of cuisineKeys) {
    const r = inHome(c)[i];
    if (r) turns.push(r);
  }
const ready = turns.filter((r) => r.image);
const pool = ready.length ? ready : turns;

const dateKey = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

/** 직접 고른 메뉴가 있으면 그 메뉴를, 없으면 차례대로 */
export const menuOf = (d: Date) => findRecipe(FEATURED[dateKey(d)]) ?? pool[dayNumber(d) % pool.length];

/** 날짜마다 순서가 달라지는 종류별 추천. 사진이 있는 메뉴가 늘 앞에 온다 */
export function picksOf(c: Cuisine, d: Date, count: number) {
  const list = inHome(c);
  if (!list.length) return [];
  const start = list.length > count ? (dayNumber(d) * count) % list.length : dayNumber(d) % list.length;
  return photoFirst(list.map((_, i) => list[(start + i) % list.length])).slice(0, count);
}
