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
const picksOf = (c, d, count = 8) => {
  const list = inCuisine(c), from = dayNo(d) * count % (list.length || 1);
  // 메뉴 수가 딱 나누어떨어져도 매일 달라지게 한 칸씩 더 민다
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
const slot = (name, src) => `<div class="slot">${src ? `<img src="${esc(src)}" alt="${esc(name)}" loading="lazy">` : `<span>${esc(name)} 이미지</span>`}</div>`;
const good = (r, hit = []) => `<a class="good" href="#${r.id}">${slot(r.name, r.image)}<h3>${esc(r.name)}</h3><p>${esc(r.time)}, ${esc(r.level)}</p>${hit.length ? `<p><b>${[...new Set(hit)].map(esc).join(", ")}</b> 들어감</p>` : ""}</a>`;
const goods = list => `<div class="goods">${list.join("")}</div>`;
const page = (title, note, list) => `<section class="list"><h1>${esc(title)}</h1><p role="status">${note}</p>${goods(list)}</section>`;
const more = (href, text) => `<a class="text-link" href="#${href}"><span>${text}</span></a>`;

/* 화면 */
const today = new Date();
const views = {
  home: () => {
    const t = menuOf(today);
    return `<section class="today"><div><p class="date">${today.getMonth() + 1}월 ${today.getDate()}일 ${"일월화수목금토"[today.getDay()]}요일의 추천</p><div><h1>${esc(t.name)}</h1><p class="say">${esc(t.intro)}</p></div>${more(t.id, "레시피 보기")}</div><a class="slot-link" href="#${t.id}" aria-label="${esc(t.name)} 레시피 보기">${slot(t.name, t.image)}</a></section>`
      + Object.keys(CUISINES).filter(c => inCuisine(c).length).map(c => `<section class="shelf"><div class="bar"><h2>${CUISINES[c]}</h2>${more(c, "모두 보기")}</div>${goods(picksOf(c, today).map(r => good(r)))}</section>`).join("");
  },
  cuisine: c => page(CUISINES[c], `메뉴 ${inCuisine(c).length}가지`, inCuisine(c).map(r => good(r))),
  search: () => {
    const q = $("q").value.trim();
    if (!q) return page("전체 메뉴", `메뉴 ${RECIPES.length}가지`, RECIPES.map(r => good(r)));
    const found = search(q);
    return found.length
      ? page(q, `메뉴 ${found.length}가지`, found.map(f => good(f.r, f.hit)))
      : page(q, "맞는 메뉴가 없어요. 재료 수를 줄여서 다시 찾아보세요. 아래는 오늘의 추천입니다.", Object.keys(CUISINES).flatMap(c => picksOf(c, today, 1)).map(r => good(r)));
  },
  recipe: r => {
    const spec = (k, label) => r[k] ? `<div><dt>${label}</dt><dd>${esc(r[k])}</dd></div>` : "";
    const others = picksOf(r.cuisine, today, 5).filter(x => x !== r).slice(0, 4);
    return `<article class="recipe">
      <div class="r-photo">${slot(r.name, r.image)}</div>
      <div class="r-head">${more(r.cuisine, CUISINES[r.cuisine])}<h1>${esc(r.name)}</h1><p>${esc(r.intro || "")}</p><dl class="spec">${spec("servings", "분량")}${spec("time", "조리 시간")}${spec("level", "난이도")}${spec("tool", "도구")}</dl></div>
      <div class="r-ing"><h2>재료</h2><ul class="ing">${r.ingredients.map(([n, amount]) => `<li><a href="#search" data-q="${esc(n)}" title="${esc(n)} 들어가는 메뉴 찾기">${slot(n, INGREDIENT_IMAGES[n])}<b>${esc(n)}</b><i>${esc(amount)}</i></a></li>`).join("")}</ul></div>
      <div class="r-steps"><h2>만드는 법</h2><ol>${r.steps.map((s, i) => `<li><span>${i + 1}</span><p>${esc(s)}</p></li>`).join("")}</ol></div>
    </article>${others.length ? `<section class="shelf"><div class="bar"><h2>다른 ${CUISINES[r.cuisine]}</h2>${more(r.cuisine, "모두 보기")}</div>${goods(others.map(x => good(x)))}</section>` : ""}`;
  }
};

/* 뒤로 가면 보던 자리로 돌아간다 */
const seen = {};
let current = "", clicked = false;
history.scrollRestoration = "manual";

function show(jump = true) {
  const key = location.hash.slice(1), r = byId(key);
  const view = r ? "recipe" : CUISINES[key] ? "cuisine" : key === "search" ? "search" : "home";
  if (view === "home" || view === "cuisine") $("q").value = "";
  document.title = (r ? r.name + " | " : CUISINES[key] ? CUISINES[key] + " | " : "") + "오늘 뭐 먹지";
  $("app").innerHTML = view === "recipe" ? views.recipe(r) : views[view](key);
  document.querySelectorAll(".top nav a").forEach(a => {
    if (a.hash.slice(1) === (r ? r.cuisine : key)) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
  if (jump) scrollTo(0, clicked ? 0 : seen[key] || 0);
  current = key;
  clicked = false;
}

/* 검색: 상단에 고정된 창 하나를 모든 화면에서 쓴다 */
const keep = v => { try { sessionStorage.setItem("q", v); } catch { } };
try { if (location.hash === "#search") $("q").value = sessionStorage.getItem("q") || ""; } catch { }
const goSearch = () => {
  keep($("q").value);
  clicked = true;
  if (location.hash === "#search") show(); else location.hash = "search";
};
$("q").addEventListener("input", () => { if ($("q").value.trim() || location.hash === "#search") goSearch(); });
$("form").addEventListener("submit", e => { e.preventDefault(); goSearch(); $("q").blur(); });

/* 달력 창 */
const cal = $("cal");
let shown;
function calendar() {
  const y = shown.getFullYear(), m = shown.getMonth(), last = new Date(y, m + 1, 0).getDate(), week = [..."일월화수목금토"];
  let cells = week.map(d => `<b>${d}</b>`).join("");
  for (let d = 1; d <= last; d++) {
    const date = new Date(y, m, d), r = menuOf(date), now = dayNo(date) === dayNo(today);
    cells += `<a href="#${r.id}"${now ? ' class="now" aria-current="date"' : ""}${d === 1 ? ` style="grid-column-start:${date.getDay() + 1}"` : ""}><i>${d}</i><small>${week[date.getDay()]}</small><div class="slot">${r.image ? `<img src="${esc(r.image)}" alt="">` : ""}</div><span>${esc(r.name)}</span></a>`;
  }
  const icon = (id, label, d) => `<button type="button" data-cal="${id}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
  cal.innerHTML = `<div class="cal-head"><h2 id="calTitle">${y}년 ${m + 1}월</h2>${icon("-1", "이전 달", "M15 4L7 12L15 20")}${icon("1", "다음 달", "M9 4L17 12L9 20")}${icon("close", "달력 닫기", "M5 5L19 19M19 5L5 19")}</div><div class="days">${cells}</div>`;
}
$("calDay").textContent = today.getDate();
$("calOpen").addEventListener("click", () => {
  shown = new Date(today.getFullYear(), today.getMonth(), 1);
  calendar();
  cal.showModal();
  cal.querySelector(".now").scrollIntoView({ block: "center" });
});
cal.addEventListener("click", e => {
  const b = e.target.closest("[data-cal]");
  if (e.target === cal || e.target.closest("a") || b?.dataset.cal === "close") return cal.close();
  if (!b) return;
  shown = new Date(shown.getFullYear(), shown.getMonth() + +b.dataset.cal, 1);
  calendar();
  cal.scrollTop = 0;
  cal.querySelector(`[data-cal="${b.dataset.cal}"]`).focus();
});

document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if ("q" in a.dataset) { $("q").value = a.dataset.q; keep(a.dataset.q); }
  if (a.hash === location.hash) { clicked = true; show(); } else clicked = true;
});
addEventListener("scroll", () => { if (location.hash.slice(1) === current) seen[current] = scrollY; }, { passive: true });
addEventListener("hashchange", () => show());
show(false);
