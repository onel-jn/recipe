import { useMemo } from "react";
import { RecipeCard } from "../components/Cards";
import { Grid } from "../components/Grid";
import { Arrow } from "../components/Icons";
import { searchPosts, searchRecipes } from "../lib/search";
import { RecipeList } from "./RecipeList";

export function SearchPage({ query }: { query: string }) {
  const recipes = useMemo(() => (query ? searchRecipes(query) : []), [query]);
  const posts = useMemo(() => (query ? searchPosts(query) : []), [query]);
  if (!query) return <RecipeList />;
  const none = !recipes.length && !posts.length;
  return (
    <section className="list">
      <header>
        <h1>{query}</h1>
        {!none && <p role="status">레시피 {recipes.length}개, 글 {posts.length}개</p>}
      </header>
      {none && <p className="empty" role="status">맞는 레시피나 글이 없어요. 낱말 수를 줄여서 다시 찾아보세요.</p>}
      {recipes.length > 0 && <Grid>{recipes.map((h) => <RecipeCard key={h.recipe.id} recipe={h.recipe} matched={h.matched} />)}</Grid>}
      {posts.length > 0 && (
        <>
          {recipes.length > 0 && <h2 className="sub">블로그</h2>}
          <div className="post-rows">
            {posts.map((h) => (
              <a key={`${h.post.id}-${h.index}`} href={`#${h.post.id}`} data-section={`s${h.index}`}>
                <small>{h.post.category}</small>
                <h3>{h.title}</h3>
                <p>{h.line}</p>
                <Arrow />
              </a>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
