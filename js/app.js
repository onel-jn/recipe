const CUISINES = { korean: "한식", chinese: "중식", western: "양식", japanese: "일식" };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const byId = id => RECIPES.find(r => r.id === id);
const inCuisine = c => RECIPES.filter(r => r.cuisine === c);

/* 날짜마다 달라지는 추천 */
const dayNo = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const turns = [];                       // 한식, 중식, 양식, 일식을 번갈아 세운 순서
for (let i = 0; turns.length < RECIPES.length; i++)
  for (const c in CUISINES) if (inCuisine(c)[i]) turns.push(inCuisine(c)[i]);
const menuOf = d => turns[dayNo(d) % turns.length];
const picksOf = (c, d, count = 3) => {
  const list = inCuisine(c), from = dayNo(d) * count % (list.length || 1);
  // 메뉴 수가 3의 배수여도 매일 달라지게 한 칸씩 더 민다
  const start = list.length % count ? from : (from + Math.floor(dayNo(d) * count / (list.length || 1))) % (list.length || 1);
  return list.map((_, i) => list[(start + i) % list.length]).slice(0, count);
};

/* 검색: 이름, 재료, 초성, 쓰는 중인 글자까지 */
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const split = (s, onlyFirst) => [...s].map(ch => {
  const c = ch.charCodeAt(0) - 0xac00;
  if (c < 0 || c > 11171) return ch;
  return onlyFirst ? CHO[Math.floor(c / 588)] : CHO[Math.floor(c / 588)] + JUNG[Math.floor(c % 588 / 28)] + JONG[c % 28];
}).join("");
const flat = s => s.toLowerCase().replace(/\s/g, "");
const has = (text, word, loose) => {
  text = flat(text);
  if (text.includes(word)) return true;
  if (/^[ㄱ-ㅎ]+$/.test(word)) return split(text, true).includes(word);
  return loose && split(text).includes(split(word));
};
function search(query) {
  const words = query.toLowerCase().split(/[\s,]+/).filter(Boolean).map(w => SAME_WORDS[w] || w);
  const whole = flat(query);
  const run = loose => RECIPES.map(r => {
    const names = [r.name, ...(r.aliases || [])];
    if (names.some(x => has(x, whole, loose))) return { r, score: 2, hit: [] };
    const hit = [];
    const ok = words.every(w => {
      const found = r.ingredients.map(i => i[0]).filter(i => has(i, w, loose));
      hit.push(...found);
      return found.length || names.some(x => has(x, w, loose)) || CUISINES[r.cuisine] === w;
    });
    return ok ? { r, score: 1, hit } : null;
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  const exact = run(false);
  return exact.length ? exact : run(true);
}

/* 조각 */
const photo = r => r.image || DRAW.dish(r.id);
const pic = r => photo(r) ? `<img src="${esc(photo(r))}" alt="" loading="lazy">` : `<span class="blank">${esc(r.name)}</span>`;
const thing = name => `<img src="${esc(INGREDIENT_IMAGES[name] || DRAW.thing(name))}" alt="">`;
const good = (r, hit = []) => {
  const list = r.ingredients.map(i => i[0]);
  const shown = [...new Set([...hit, ...list])].slice(0, Math.max(3, hit.length));
  return `<a class="good" href="#${r.id}"><div class="pic">${pic(r)}</div><h3>${esc(r.name)}</h3><p>${esc(r.time)}, ${esc(r.level)}</p><p>${shown.map(i => hit.includes(i) ? `<mark>${esc(i)}</mark>` : esc(i)).join(", ")}</p></a>`;
};
const ingLink = name => `<a href="#search" data-q="${esc(name)}">${thing(name)}${esc(name)}</a>`;

/* 화면 */
const today = new Date();
let shown = new Date(today.getFullYear(), today.getMonth(), 1);

function calendar() {
  const y = shown.getFullYear(), m = shown.getMonth(), last = new Date(y, m + 1, 0).getDate();
  let cells = [..."일월화수목금토"].map(d => `<b>${d}</b>`).join("");
  for (let d = 1; d <= last; d++) {
    const date = new Date(y, m, d), r = menuOf(date), now = dayNo(date) === dayNo(today);
    cells += `<a href="#${r.id}"${now ? ' class="now" aria-current="date"' : ""}${d === 1 ? ` style="grid-column-start:${date.getDay() + 1}"` : ""} aria-label="${m + 1}월 ${d}일 ${esc(r.name)}"><i>${d}</i>${photo(r) ? `<img src="${esc(photo(r))}" alt="">` : ""}<span>${esc(r.name)}</span></a>`;
  }
  const arrow = p => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.500" aria-hidden="true"><path d="${p}"/></svg>`;
  return `<div class="month-head"><h2>${y}년 ${m + 1}월</h2><button type="button" data-move="-1" aria-label="이전 달">${arrow("M13 3L6 10L13 17")}</button><button type="button" data-move="1" aria-label="다음 달">${arrow("M7 3L14 10L7 17")}</button></div><p>날마다 한 가지씩, 이달의 추천 메뉴입니다.</p><div class="cal">${cells}</div>`;
}

const views = {
  home: () => `
    <section class="shelf-ing"><h2>재료로 찾기</h2><div class="ings">${PICK_INGREDIENTS.map(ingLink).join("")}</div></section>
    ${Object.keys(CUISINES).filter(c => inCuisine(c).length).map(c => `
      <section class="shelf"><div class="shelf-head"><h2>${CUISINES[c]}</h2><p>오늘의 추천</p><a href="#${c}">${CUISINES[c]} ${inCuisine(c).length}가지 모두 보기</a></div>
      <div class="goods">${picksOf(c, today).map(r => good(r)).join("")}</div></section>`).join("")}
    <section class="month" id="month">${calendar()}</section>`,

  cuisine: c => `<section class="list"><h2>${CUISINES[c]}</h2><p>메뉴 ${inCuisine(c).length}가지</p><div class="goods wide">${inCuisine(c).map(r => good(r)).join("")}</div></section>`,

  search: () => {
    const q = $("q").value.trim();
    if (!q) return `<section class="list"><h2>전체 메뉴</h2><p>메뉴 ${RECIPES.length}가지</p><div class="goods wide">${RECIPES.map(r => good(r)).join("")}</div></section>`;
    const found = search(q);
    if (found.length) return `<section class="list"><h2>${esc(q)}</h2><p role="status">메뉴 ${found.length}가지를 찾았어요</p><div class="goods wide">${found.map(f => good(f.r, f.hit)).join("")}</div></section>`;
    return `<section class="list"><h2>${esc(q)}</h2><p role="status">맞는 메뉴가 없어요. 재료 수를 줄이거나 아래 재료로 찾아보세요.</p><div class="none"><div class="ings">${PICK_INGREDIENTS.map(ingLink).join("")}</div></div></section>`;
  },

  recipe: r => {
    const icon = {
      servings: '<path d="M4 18H30A13 11 0 0 1 4 18ZM12 30H22V32H12Z"/><path d="M12 5Q9 9 12 13M20 5Q17 9 20 13" fill="none" stroke="#000" stroke-width="2.500"/>',
      time: '<path d="M14 1H20V5H14Z"/><circle cx="17" cy="19" r="13"/><path d="M17 11V19L22 23" fill="none" stroke="#fff" stroke-width="2.500"/>',
      level: '<path d="M8 16A7 7 0 0 1 10 4A8 8 0 0 1 24 4A7 7 0 0 1 26 16V24H8ZM8 26H26V31H8Z"/>',
      tool: '<path d="M1 12H33V15H30V25Q30 30 25 30H9Q4 30 4 25V15H1ZM5 7H29V10H5ZM14 3H20V6H14Z"/>'
    };
    const spec = (k, label) => r[k] ? `<div><svg viewBox="0 0 34 34" aria-hidden="true">${icon[k]}</svg><span><dt>${label}</dt><dd>${esc(r[k])}</dd></span></div>` : "";
    const others = inCuisine(r.cuisine).filter(x => x !== r).slice(0, 4);
    return `<article class="recipe">
      <div class="r-head"><a href="#${r.cuisine}">${CUISINES[r.cuisine]}</a><h1>${esc(r.name)}</h1><p>${esc(r.intro || "")}</p></div>
      <div class="r-ing"><h2>재료</h2><ul class="scatter">${r.ingredients.map(([name, amount]) => `<li><a href="#search" data-q="${esc(name)}">${thing(name)}<b>${esc(name)}</b>${esc(amount)}</a></li>`).join("")}</ul><p class="tip">재료를 누르면 그 재료가 들어가는 다른 메뉴를 볼 수 있어요.</p></div>
      <dl class="spec">${spec("servings", "분량")}${spec("time", "조리 시간")}${spec("level", "난이도")}${spec("tool", "도구")}</dl>
      <div class="r-photo">${photo(r) ? `<img${r.image ? ' class="real"' : ""} src="${esc(photo(r))}" alt="${esc(r.name)}">` : pic(r)}</div>
      <div class="r-steps"><h2>만드는 법</h2><ol>${r.steps.map((s, i) => `<li><span>${i + 1}.</span><p>${esc(s)}</p></li>`).join("")}</ol></div>
    </article>
    ${others.length ? `<section class="others"><h2>다른 ${CUISINES[r.cuisine]}</h2><div class="goods${others.length > 3 ? " wide" : ""}">${others.map(x => good(x)).join("")}</div></section>` : ""}`;
  }
};

function show(jump = true) {
  const key = location.hash.slice(1), r = byId(key);
  const view = r ? "recipe" : CUISINES[key] ? "cuisine" : key === "search" ? "search" : "home";
  document.body.dataset.view = view;
  document.title = (r ? r.name + " | " : CUISINES[key] ? CUISINES[key] + " | " : "") + "오늘 뭐 먹지";
  if (view !== "search") $("q").value = view === "home" ? "" : $("q").value;
  $("app").innerHTML = view === "recipe" ? views.recipe(r) : views[view](key);
  document.querySelectorAll(".top nav a").forEach(a => {
    if (a.hash.slice(1) === (r ? r.cuisine : key)) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
  if (jump) scrollTo({ top: 0, behavior: "instant" });
}

const t = menuOf(today);
$("today").href = "#" + t.id;
$("today").innerHTML = pic(t) + `<div><strong>${esc(t.name)}</strong><span>${today.getMonth() + 1}월 ${today.getDate()}일 ${"일월화수목금토"[today.getDay()]}요일의 추천</span></div>`;

const keep = v => { try { sessionStorage.setItem("q", v); } catch { } };
try { if (location.hash === "#search") $("q").value = sessionStorage.getItem("q") || ""; } catch { }

$("q").addEventListener("input", () => {
  keep($("q").value);
  if (location.hash === "#search") show(false);
  else if ($("q").value.trim()) location.hash = "search";
});
$("form").addEventListener("submit", e => {
  e.preventDefault();
  if (location.hash === "#search") show(); else location.hash = "search";
  $("q").blur();
});
document.addEventListener("click", e => {
  const a = e.target.closest("[data-q]"), b = e.target.closest("[data-move]");
  if (a) { $("q").value = a.dataset.q; keep(a.dataset.q); if (location.hash === "#search") show(); }
  else if (e.target.closest('footer a')) { $("q").value = ""; keep(""); if (location.hash === "#search") show(); }
  if (b) {
    shown = new Date(shown.getFullYear(), shown.getMonth() + +b.dataset.move, 1);
    $("month").innerHTML = calendar();
    document.querySelector(`[data-move="${b.dataset.move}"]`).focus();
  }
});
addEventListener("hashchange", () => show());
show(false);
