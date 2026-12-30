import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CalendarDialog } from "./components/CalendarDialog";
import { RandomDialog } from "./components/RandomDialog";
import { Header } from "./components/Header";
import { CUISINES, LOW_NAME, cuisineKeys, findPost, findRecipe, isCuisine, isLow } from "./lib/catalog";
import { go, useRoute } from "./lib/route";
import { SITE, postUrl, shareUrl } from "./lib/site";
import { BlogList } from "./pages/BlogList";
import { Home } from "./pages/Home";
import { Pantry } from "./pages/Pantry";
import { LowList } from "./pages/LowList";
import { PostDetail } from "./pages/PostDetail";
import { RecipeDetail } from "./pages/RecipeDetail";
import { RecipeList } from "./pages/RecipeList";
import { SearchPage } from "./pages/SearchPage";

const store = {
  get: () => {
    try {
      return sessionStorage.getItem("q") ?? "";
    } catch {
      return "";
    }
  },
  set: (v: string) => {
    try {
      sessionStorage.setItem("q", v);
    } catch {
      /* 저장할 수 없는 환경이면 넘어간다 */
    }
  },
};

export function App() {
  const route = useRoute();
  const [query, setQuery] = useState(() => (location.hash === "#search" ? store.get() : ""));
  const [calendar, setCalendar] = useState(false);
  const [dice, setDice] = useState(false);
  useLayoutEffect(() => setDice(false), [route]);

  const recipe = findRecipe(route);
  const post = findPost(route);
  const keepsQuery = route === "search" || recipe || post;
  const shown = keepsQuery ? query : "";

  /* 새 화면은 맨 위에서, 뒤로 가면 보던 자리에서 시작한다 */
  const seen = useRef<Record<string, number>>({});
  const clicked = useRef(false);
  const section = useRef<string | null>(null);

  useEffect(() => {
    history.scrollRestoration = "manual";
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      clicked.current = true;
      section.current = a.dataset.section ?? null;
      if (a.hash === location.hash) scrollTo(0, 0);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useLayoutEffect(() => {
    scrollTo(0, clicked.current ? 0 : (seen.current[route] ?? 0));
    if (section.current) document.getElementById(section.current)?.scrollIntoView();
    clicked.current = false;
    section.current = null;
    const onScroll = () => {
      if (location.hash.slice(1) === route) seen.current[route] = scrollY;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [route]);

  const pageName = recipe?.name ?? post?.title ?? (isCuisine(route) ? CUISINES[route] : isLow(route) ? LOW_NAME : { recipes: "레시피", blog: "블로그", pantry: "재료로 찾기" }[route]);
  useEffect(() => {
    document.title = pageName ? `${pageName} | Recipe` : "Recipe | 집밥 레시피와 제철 요리 노트";
  }, [pageName]);
  useEffect(() => {
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", recipe ? shareUrl(recipe.id) : post ? postUrl(post.id) : SITE);
  }, [recipe, post]);

  const search = (value: string) => {
    setQuery(value);
    store.set(value);
    if (route !== "search" && value.trim()) {
      clicked.current = true;
      go("search");
    } else if (route === "search") scrollTo(0, 0);
  };

  const page = recipe ? (
    <RecipeDetail recipe={recipe} onSearch={search} />
  ) : post ? (
    <PostDetail post={post} />
  ) : isCuisine(route) ? (
    <RecipeList cuisine={route} />
  ) : isLow(route) ? (
    <LowList cuisine={cuisineKeys.find((c) => route.endsWith(`-${c}`))} />
  ) : route === "recipes" ? (
    <RecipeList />
  ) : route === "pantry" ? (
    <Pantry />
  ) : route === "blog" ? (
    <BlogList />
  ) : route === "search" ? (
    <SearchPage query={query.trim()} />
  ) : (
    <Home />
  );

  const tab = isLow(route) || recipe?.low ? "low" : recipe || isCuisine(route) || route === "recipes" || route === "pantry" ? "recipes" : post || route === "blog" ? "blog" : undefined;

  return (
    <>
      <Header tab={tab} query={shown} onSearch={search} onDice={() => setDice(true)} onCalendar={() => setCalendar(true)} />
      <main key={route}>{page}</main>
      {dice && <RandomDialog low={tab === "low"} except={recipe?.id} onClose={() => setDice(false)} />}
      {calendar && <CalendarDialog low={tab === "low"} onClose={() => setCalendar(false)} />}
    </>
  );
}
