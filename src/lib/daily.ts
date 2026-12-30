import { RECIPES } from "../data/recipes";
import type { Cuisine, Recipe } from "../types";
import { cuisineKeys, inCuisine } from "./catalog";

export const WEEK = [..."일월화수목금토"];
export const today = new Date();

export const dayNumber = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

// 종류를 번갈아 세운 순서. 사진이 일주일 치 이상 모이면 사진이 있는 메뉴만 추천한다
const turns: Recipe[] = [];
for (let i = 0; turns.length < RECIPES.length; i++)
  for (const c of cuisineKeys) {
    const r = inCuisine(c)[i];
    if (r) turns.push(r);
  }
const ready = turns.filter((r) => r.image);
const pool = ready.length >= 7 ? ready : turns;

export const menuOf = (d: Date) => pool[dayNumber(d) % pool.length];

/** 날짜마다 순서가 달라지는 종류별 추천 */
export function picksOf(c: Cuisine, d: Date, count: number) {
  const list = inCuisine(c);
  if (!list.length) return [];
  const start = list.length > count ? (dayNumber(d) * count) % list.length : dayNumber(d) % list.length;
  return list.map((_, i) => list[(start + i) % list.length]).slice(0, count);
}
