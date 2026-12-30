import { POSTS } from "../data/posts";
import { dayNumber, today } from "../lib/daily";
import { PillLink } from "./Common";
import { Arrow } from "./Icons";

const ROWS = 5;

/** 메인 하단의 블로그. 날마다 대표 글이 바뀌고 그다음 글들이 옆에 이어진다 */
export function BlogFeature() {
  const start = dayNumber(today) % POSTS.length;
  const [lead, ...rest] = POSTS.map((_, i) => POSTS[(start + i) % POSTS.length]).slice(0, ROWS + 1);
  if (!lead) return null;
  return (
    <section className="blog-dark">
      <header>
        <h2>블로그</h2>
        <PillLink to="blog">모두 보기</PillLink>
      </header>

      <a className="lead-post" href={`#${lead.id}`}>
        <div>
          <span className="tag">{lead.category}</span>
          <h3>{lead.title}</h3>
          <p>{lead.intro}</p>
        </div>
        <div className="inside">
          <ul>
            {lead.sections.slice(0, 3).map(([title]) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
          <Arrow />
        </div>
      </a>

      <div className="more-posts">
        {rest.map((p) => (
          <a key={p.id} href={`#${p.id}`}>
            <small>{p.category}</small>
            <h3>{p.title}</h3>
            <Arrow />
          </a>
        ))}
      </div>
    </section>
  );
}
