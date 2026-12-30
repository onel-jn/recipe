import { POSTS } from "../data/posts";
import { RECIPES } from "../data/recipes";
import type { Cuisine } from "../types";

export const CUISINES: Record<Cuisine, string> = { korean: "한식", chinese: "중식", western: "양식", japanese: "일식" };
export const cuisineKeys = Object.keys(CUISINES) as Cuisine[];

export const isCuisine = (key: string): key is Cuisine => key in CUISINES;
export const inCuisine = (c: Cuisine) => RECIPES.filter((r) => r.cuisine === c);
export const findRecipe = (id?: string) => RECIPES.find((r) => r.id === id);
export const findPost = (id?: string) => POSTS.find((p) => p.id === id);
