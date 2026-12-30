import { RecipeCard } from "../components/Cards";
import { Crumb } from "../components/Common";
import { Grid } from "../components/Grid";
import { PostBlock } from "../components/PostBlock";
import { ShareButton } from "../components/RecipeActions";
import { Slot } from "../components/Slot";
import { POSTS } from "../data/posts";
import { findRecipe, photoFirst } from "../lib/catalog";
import { postUrl } from "../lib/site";
import type { Post } from "../types";

const jump = (id: string) => {
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
};

export function PostDetail({ post }: { post: Post }) {
  const at = POSTS.indexOf(post);
  const prev = POSTS[at - 1];
  const next = POSTS[at + 1];
  const recipes = photoFirst(post.recipes.map(findRecipe).filter((r) => r !== undefined));
  return (
    <>
      <article className="post">
        <header>
          <div className="cover">
            <Slot name="대표" src={post.image} />
          </div>
          <div className="title">
            <div className="with-action">
              <Crumb to="blog">블로그</Crumb>
              <ShareButton title={post.title} url={postUrl(post.id)} />
            </div>
            <div>
              <p className="category">{post.category}</p>
              <h1>{post.title}</h1>
            </div>
          </div>
        </header>
        <nav className="toc" aria-label="목차">
          <div>
            {post.sections.map(([title], i) => (
              <button key={title} type="button" onClick={() => jump(`s${i}`)}>
                {title}
              </button>
            ))}
          </div>
        </nav>
        <div className="body">
          <p className="lead">{post.intro}</p>
          {post.sections.map(([title, ...blocks], i) => (
            <section id={`s${i}`} key={title}>
              <h2>{title}</h2>
              {blocks.map((b, k) => <PostBlock key={k} block={b} />)}
            </section>
          ))}
        </div>
      </article>

      {recipes.length > 0 && (
        <section className="shelf">
          <div className="band">
            <h2>직접 만들어 보기</h2>
          </div>
          <Grid>{recipes.map((r) => <RecipeCard key={r.id} recipe={r} />)}</Grid>
        </section>
      )}

      <nav className="turn" aria-label="다른 글">
        {prev ? <a href={`#${prev.id}`}><small>이전 글</small>{prev.title}</a> : <span />}
        {next ? <a href={`#${next.id}`}><small>다음 글</small>{next.title}</a> : <span />}
      </nav>
    </>
  );
}
