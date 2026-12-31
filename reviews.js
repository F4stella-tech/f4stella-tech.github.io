// Тоглогчдын review: тавиурын доорх хэсэг, бичих цонх, scroll-той зохицсон хөдөлгөөн.
const $ = id => document.getElementById(id);
const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
const img = (src, cls = "") => { const i = new Image(); i.className = cls; i.alt = ""; i.src = src; return i; };
const WORDS = ["", "Таалагдсангүй", "Дажгүй л юм", "Болж байна", "Гоё байна", "Гайхалтай"];
const COLUMNS = "user_id,game,stars,body,name,photo,created_at";

let db, me, games = [], owner = false, reviews = [], samples = [];
const game = id => games.find(g => g.id === id);
// Нээгдсэн тоглоомд л review бичнэ. Эзэн нь нээхээсээ өмнө туршиж болно.
const open = g => !g.secret && Boolean(g.play || owner);
const mine = g => reviews.find(r => r.game === g.id && r.user_id === me);
const shown = () => [...reviews, ...samples].filter(r => game(r.game) && open(game(r.game))).sort((a, b) => b.created_at.localeCompare(a.created_at));

export async function loadReviews(client, user, list) {
  [db, me, games, owner, reviews, samples] = [client, user?.id, list, false, [], []];
  if (db && me) {
    const [all, own] = await Promise.all([db.from("reviews").select(COLUMNS), db.rpc("is_owner")]);
    if (!all.error) {
      reviews = all.data; owner = own.data === true;
      if (owner) samples = ((await db.from("sample_reviews").select("*")).data ?? []).map(r => ({ ...r, sample: true }));
    }
    if (all.error) games = [];
  } else games = [];
  render();
}

export function clearReviews() { [games, reviews, samples, owner] = [[], [], [], false]; render(); }

// ---------- Зурах
const STAR = "M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z";
function stars(n, label = `5-аас ${n} од`) {
  const box = el("span", "stars"); box.setAttribute("role", "img"); box.setAttribute("aria-label", label);
  box.style.setProperty("--n", n);
  const row = `<svg viewBox="0 0 128 24" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<path transform="translate(${i * 26})" d="${STAR}"/>`).join("")}</svg>`;
  box.innerHTML = row + `<i>${row}</i>`;
  return box;
}

function day(iso) {
  const d = new Date(iso), days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 864e5);
  if (days <= 0) return "Өнөөдөр";
  if (days === 1) return "Өчигдөр";
  if (days < 7) return `${days} өдрийн өмнө`;
  return `${d.getFullYear()} оны ${d.getMonth() + 1}-р сарын ${d.getDate()}`;
}

const average = list => list.reduce((s, r) => s + r.stars, 0) / list.length;

function summary(g) {
  const list = shown().filter(r => r.game === g.id), box = el("article", "sum");
  const info = el("div", "sum-info", el("h3", "", g.name));
  if (list.length) {
    const avg = average(list), text = avg.toFixed(1).replace(".", ",");
    info.append(el("p", "big", text), stars(avg, `Дундаж ${text}`), el("p", "count", `${list.length} review`));
  } else info.append(el("p", "count", "Анхны review-г чи бичээрэй."));
  if (mine(g)) info.append(el("p", "done", "Чи review-гээ бичсэн."));
  else { const b = el("button", "write", "Review бичих"); b.type = "button"; b.onclick = () => compose(g); info.append(b); }
  box.append(el("div", "sum-book", img(`books/${g.cover}.webp`)), info);
  return box;
}

function page(r, i) {
  const g = game(r.game), card = el("article", "page" + (r.body.length < 60 ? " short" : ""));
  card.style.setProperty("--side", i % 2 ? 1 : -1); card.style.setProperty("--tilt", [-1.1, .8, -.5, 1.2, -.8][i % 5] + "deg");
  const face = el("span", "face", r.name.trim()[0]?.toUpperCase() ?? "?");
  if (r.photo) { const p = img(r.photo); p.referrerPolicy = "no-referrer"; p.onerror = () => p.remove(); face.append(p); }
  card.append(
    img(`books/${g.cover}.webp`, "mini"),
    el("header", "", el("h3", "", g.name), stars(r.stars)),
    el("p", "body", r.body),
    el("footer", "", face, el("span", "by", el("b", "", r.name), el("time", "", day(r.created_at)))),
  );
  if (r.sample) card.querySelector("footer").append(el("span", "tag", "Жишээ"));
  else if (owner) {
    const x = el("button", "remove", "Устгах"); x.type = "button";
    x.onclick = () => remove("reviews", q => q.eq("user_id", r.user_id).eq("game", r.game), `${r.name}-ийн review-г устгах уу?`, () => { reviews = reviews.filter(o => o !== r); });
    card.querySelector("footer").append(x);
  }
  return card;
}

let cols = 0;
const columns = () => document.documentElement.clientWidth < 1080 ? 1 + (document.documentElement.clientWidth >= 700) : 2;
function render() {
  const list = shown(), rated = games.filter(open), box = $("reviews");
  box.hidden = $("jump").hidden = !rated.length; cols = columns();
  document.body.classList.toggle("has-reviews", Boolean(rated.length));
  $("sums").replaceChildren(...rated.map(summary));
  $("sample-note").hidden = !samples.length;
  const lanes = Array.from({ length: cols }, () => el("div", "lane"));
  list.forEach((r, i) => lanes[i % cols].append(page(r, i)));
  if (!list.length) lanes[0].append(el("article", "page blank", el("p", "body", "Энэ хуудас хоосон байна. Анхны үгийг нь чи бич.")));
  $("pages").replaceChildren(...lanes);
  $("jump-text").textContent = list.length ? `${list.length} review` : "Review бичих";
  measure();
}

async function remove(table, filter, question, after) {
  if (!confirm(question)) return;
  const { error } = await filter(db.from(table).delete());
  if (error) return alert("Устгаж чадсангүй. Дахин оролдоно уу.");
  after(); render();
}
$("sample-remove").onclick = () => remove("sample_reviews", q => q.gt("id", 0), "Жишээ review-үүдийг бүрмөсөн устгах уу?", () => { samples = []; });

// ---------- Бичих цонх
let target;
export const canWrite = g => games.includes(g) && open(g) && !mine(g);
export function compose(g) {
  target = g;
  $("form").reset(); $("send").disabled = false; $("form-error").textContent = ""; $("star-word").textContent = "Одоо сонгоорой"; $("left").textContent = "600";
  $("form-book").src = `books/${g.cover}.webp`; $("form-name").textContent = g.name;
  $("write").showModal();
}
$("write-close").onclick = () => $("write").close();
$("form").oninput = () => {
  const n = Number(new FormData($("form")).get("stars"));
  if (n) $("star-word").textContent = WORDS[n];
  $("left").textContent = 600 - $("text").value.length;
};
$("form").onsubmit = async e => {
  e.preventDefault();
  const n = Number(new FormData($("form")).get("stars")), body = $("text").value.trim();
  if (!n) { $("form-error").textContent = "Одоо сонгоно уу."; return; }
  if (body.length < 2) { $("form-error").textContent = "Хэдэн үг бичээрэй."; return; }
  $("send").disabled = true; $("form-error").textContent = "";
  const { data, error } = await db.from("reviews").insert({ game: target.id, stars: n, body }).select(COLUMNS).single();
  $("send").disabled = false;
  if (error) { $("form-error").textContent = error.code === "23505" ? "Чи энэ тоглоомд review бичсэн байна." : "Хадгалж чадсангүй. Дахин оролдоно уу."; return; }
  reviews.push(data); $("write").close(); render();
  $("pages").querySelector(".page")?.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "center" });
};

// ---------- Scroll: ном бүр тавиураас хөөрч, хуудсууд ханан дээр бууна.
const still = matchMedia("(prefers-reduced-motion: reduce)");
let parts = [], frame = 0, last = 0;
const top = n => { let y = 0; for (; n; n = n.offsetParent) y += n.offsetTop; return y; };

export function measure() {
  const vh = innerHeight, end = Math.max(1, document.documentElement.scrollHeight - vh), on = !$("reviews").hidden;
  const old = new Map(parts.map(p => [p.node, p.now]));
  const add = (nodes, from, length) => [...nodes].map((node, i) => {
    const a = from(node, i), b = Math.max(a + 1, Math.min(a + length, end - 8));
    return { node, a, b, now: old.get(node) ?? 0 };
  });
  parts = !on ? [] : [
    ...add(document.querySelectorAll(".cell"), n => Math.max(0, top(n) + n.offsetHeight - vh * .97), vh * .8),
    ...add(document.querySelectorAll("#hello"), () => 0, vh * .5),
    ...add(document.querySelectorAll(".page"), (n, i) => top(n) - vh * (1.02 - (i % cols) * .05), vh * .46),
    ...add(document.querySelectorAll(".sum"), n => top(n) - vh * .95, vh * .5),
  ];
  if (!on) document.querySelectorAll(".cell, #hello").forEach(n => n.style.setProperty("--p", 0));
  tick();
}

function tick(now = performance.now()) {
  const ease = 1 - Math.exp(-Math.min(50, frame ? now - last : 16) / 90); // дэлгэцийн Hz-ээс хамаарахгүй
  frame = 0; last = now;
  let moving = false;
  for (const p of parts) {
    const goal = still.matches ? Number(!p.node.matches(".cell, #hello")) : Math.min(1, Math.max(0, (scrollY - p.a) / (p.b - p.a)));
    const gap = goal - p.now;
    p.now = Math.abs(gap) < .002 || still.matches ? goal : p.now + gap * ease;
    if (p.now !== goal) moving = true;
    const value = p.now.toFixed(4);
    if (p.value !== value) p.node.style.setProperty("--p", p.value = value);
  }
  if (moving) frame = requestAnimationFrame(tick);
}
addEventListener("scroll", () => {
  if (frame) return;
  last = performance.now(); frame = requestAnimationFrame(tick);
}, { passive: true });
addEventListener("resize", () => { if (cols && cols !== columns()) render(); else measure(); });
addEventListener("load", measure);
document.fonts?.ready.then(measure);
