import { POSTS } from "../data/posts";
import { RECIPES, SAME_WORDS } from "../data/recipes";
import type { Block, Post, Recipe } from "../types";
import { CUISINES } from "./catalog";

/* 한글을 자모로 풀어 초성 검색과 쓰는 중인 글자를 처리한다 */
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
const JUNG = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];

const split = (text: string, firstOnly = false) =>
  [...text]
    .map((ch) => {
      const c = ch.charCodeAt(0) - 0xac00;
      if (c < 0 || c > 11171) return ch;
      const cho = CHO[Math.floor(c / 588)];
      return firstOnly ? cho : cho + JUNG[Math.floor((c % 588) / 28)] + JONG[c % 28];
    })
    .join("");

const flat = (s: string) => s.toLowerCase().replace(/\s/g, "");
const wordsOf = (query: string) => query.toLowerCase().split(/[\s,]+/).filter(Boolean);

function has(text: string, word: string, loose: boolean) {
  const t = flat(text);
  if (t.includes(word)) return true;
  if (/^[ㄱ-ㅎ]+$/.test(word)) return split(t, true).includes(word);
  return loose && split(t).includes(split(word));
}

export interface RecipeHit {
  recipe: Recipe;
  matched: string[];
}

export function searchRecipes(query: string): RecipeHit[] {
  const words = wordsOf(query).map((w) => SAME_WORDS[w] ?? w);
  const whole = flat(query);

  const run = (loose: boolean) =>
    RECIPES.flatMap((recipe) => {
      const names = [recipe.name, recipe.full ?? "", ...(recipe.aliases ?? [])];
      if (names.some((n) => has(n, whole, loose))) return [{ recipe, matched: [] as string[], score: 2 }];

      const matched = new Set<string>();
      const ok = words.every((w) => {
        const found = recipe.ingredients.map((i) => i[0]).filter((i) => has(i, w, loose));
        found.forEach((i) => matched.add(i));
        return found.length > 0 || names.some((n) => has(n, w, loose)) || CUISINES[recipe.cuisine] === w || !!recipe.kind?.includes(w);
      });
      return ok ? [{ recipe, matched: [...matched], score: 1 }] : [];
    }).sort((a, b) => b.score - a.score);

  const exact = run(false);
  return exact.length ? exact : run(true);
}

export interface PostHit {
  post: Post;
  index: number;
  title: string;
  line: string;
}

const linesOf = (b: Block): string[] => {
  if (typeof b === "string") return [b];
  if ("table" in b) return b.table.slice(1).map((row) => row.join(", "));
  return Object.values(b).flat();
};

export function searchPosts(query: string): PostHit[] {
  const words = wordsOf(query);
  const hasAll = (s: string) => words.every((w) => s.toLowerCase().includes(w));

  return POSTS.flatMap((post) =>
    post.sections.flatMap(([title, ...blocks], index) => {
      const lines = blocks.flatMap(linesOf);
      if (!hasAll([post.title, title, ...lines].join(" "))) return [];
      const line = lines.find(hasAll) ?? lines.find((l) => words.some((w) => l.toLowerCase().includes(w))) ?? lines[0];
      return [{ post, index, title, line, score: hasAll(`${post.title} ${title}`) ? 1 : 0 }];
    }),
  ).sort((a, b) => b.score - a.score);
}
