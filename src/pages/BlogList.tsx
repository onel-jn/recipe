import { PostCard } from "../components/Cards";
import { Grid } from "../components/Grid";
import { POSTS } from "../data/posts";

export const BlogList = () => (
  <section className="list">
    <header>
      <h1>블로그</h1>
    </header>
    <Grid className="posts">{POSTS.map((p) => <PostCard key={p.id} post={p} />)}</Grid>
  </section>
);
