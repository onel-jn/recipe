import { CUISINES } from "../lib/catalog";
import type { Post, Recipe } from "../types";
import { Arrow } from "./Icons";
import { Slot } from "./Slot";

export const RecipeCard = ({ recipe, matched = [], note }: { recipe: Recipe; matched?: string[]; note?: string[] }) => (
  <a className="card" href={`#${recipe.id}`}>
    <Slot name={recipe.name} src={recipe.image} />
    <div className="caption">
      <div>
        <h3>{recipe.name}</h3>
        <p>{recipe.kind ?? CUISINES[recipe.cuisine]}</p>
        {note && <p className="note">{note.map((n) => <span key={n}>{n}</span>)}</p>}
        {matched.length > 0 && (
          <p>
            <b>{matched.join(", ")}</b> 들어감
          </p>
        )}
      </div>
      <Arrow />
    </div>
  </a>
);

export const PostCard = ({ post }: { post: Post }) => (
  <a className="card post-card" href={`#${post.id}`}>
    <Slot name="대표" src={post.image} />
    <div className="caption">
      <div>
        <p>{post.category}</p>
        <h3>{post.title}</h3>
        <p className="clamp">{post.intro}</p>
      </div>
    </div>
  </a>
);
