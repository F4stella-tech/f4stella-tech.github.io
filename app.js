const $ = id => document.getElementById(id);
const { supabaseUrl, supabaseKey } = window.SITE;
const db = supabaseUrl && supabaseKey ? supabase.createClient(supabaseUrl, supabaseKey) : null;
const NOTE = $("note").textContent;
let games = [];

const status = g => g.hint ?? (g.play ? "Тоглох" : "Удахгүй");

function show(view) { document.body.dataset.view = view; $("me").hidden = view !== "home"; layout(); }

function note(text, action) {
  $("note").textContent = text;
  if (!action) return;
  const b = document.createElement("button");
  b.type = "button"; b.textContent = action.label; b.onclick = action.run;
  $("note").append(b);
}

// ---------- Тавиур
function layout() {
  const w = document.documentElement.clientWidth, login = document.body.dataset.view === "login";
  const two = w < 760 || (w < 1000 && innerHeight > w), cols = two ? 2 : 4, cw = two ? 2.05 : 2.2;
  const byHeight = Math.max(80, innerHeight * (login ? .145 : .17));
  const u = Math.min((w - 12) / (cols * cw), byHeight, 190);
  $("shelf").style.setProperty("--u", u + "px");
  $("shelf").style.setProperty("--cw", cw);
  if ($("shelf").dataset.cols === String(cols) && $("shelf").children.length) return;
  $("shelf").dataset.cols = cols;
  $("shelf").replaceChildren();
  for (let i = 0; i < games.length; i += cols) {
    const row = document.createElement("div");
    row.className = "row";
    row.append(...games.slice(i, i + cols).map(cell));
    $("shelf").append(row);
  }
}

function cell(g) {
  const el = document.createElement("div"), book = document.createElement("button"), label = document.createElement("div");
  el.className = "cell"; book.className = "book"; label.className = "label"; book.type = "button";
  book.setAttribute("aria-label", `${g.name}: дэлгэрэнгүй`);
  const pic = (cls, file) => { const im = new Image(); im.className = cls; im.alt = ""; im.src = `books/${file}.webp`; return im; };
  const lift = document.createElement("span"); lift.className = "lift"; lift.append(pic("b", g.cover));
  if (g.lit) lift.append(pic("b lit", g.cover + "-lit"));
  book.append(pic("s", g.cover + "-shadow"));
  if (g.spill) book.append(pic("s lit", g.cover + "-spill"));
  book.append(lift); book.dataset.cover = g.cover;
  book.onclick = () => open(g);
  const name = document.createElement("b"), st = document.createElement("span");
  name.textContent = g.name; st.textContent = status(g); if (!g.secret) st.className = "new";
  label.append(name, st); el.append(book, label);
  return el;
}

function open(g) {
  const card = $("card"), canPlay = Boolean(g.play) && document.body.dataset.view === "home";
  card.classList.toggle("secret", Boolean(g.secret));
  card.style.setProperty("--art", g.art ? `url("${g.art}")` : "none");
  $("card-img").src = `books/${g.cover}.webp`;
  $("card-lit").hidden = !g.lit; if (g.lit) $("card-lit").src = `books/${g.cover}-lit.webp`;
  $("card-name").textContent = g.name;
  for (const k of ["genre", "quote"]) { $("card-" + k).textContent = g[k] ?? ""; $("card-" + k).hidden = !g[k]; }
  $("card-lines").replaceChildren(...g.lines.map(t => { const p = document.createElement("p"); p.textContent = t; return p; }));
  $("card-play").hidden = !canPlay; $("card-soon").hidden = canPlay;
  if (canPlay) $("card-play").href = g.play;
  $("card-soon").textContent = g.play ? "Тоглохын тулд нэвтрээрэй" : g.soon;
  [...card.querySelectorAll(".tale > *:not(div), #card-lines p")].filter(el => !el.hidden).forEach((el, i) => el.style.setProperty("--i", i));
  card.showModal();
}
$("close").onclick = () => $("card").close();
$("card").onclick = e => { if (e.target === $("card")) $("card").close(); };

// ---------- Нэвтрэлт
function enter(user) {
  const m = user?.user_metadata ?? {}, name = m.full_name || m.name || user?.email || "Зочин";
  $("who").textContent = name;
  $("hi").textContent = `Сайн уу, ${name.split(" ")[0]}`;
  $("face").hidden = !m.avatar_url; if (m.avatar_url) $("face").src = m.avatar_url;
  show("home");
}

$("google").onclick = async () => {
  if (!db) return note("Google нэвтрэлт хараахан холбогдоогүй байна.", { label: "Түр зочноор орж үзэх", run: () => enter() });
  $("google").disabled = true;
  const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
  if (error) { $("google").disabled = false; note("Нэвтэрч чадсангүй. Дахин оролдоно уу."); }
};

$("out").onclick = async () => {
  if (db) await db.auth.signOut({ scope: "local" });
  $("google").disabled = false; note(NOTE); show("login");
};

async function start() {
  games = await (await fetch("games.json")).json();
  if (!db) return show("login");
  const { data: { session } } = await db.auth.getSession();
  if (!session) {
    show("login");
    if (/[?#&]error/.test(location.href)) note("Нэвтэрч чадсангүй. Дахин оролдоно уу.");
    return;
  }
  const { data: allowed, error } = await db.rpc("can_play");
  if (allowed) return enter(session.user);
  show("login");
  if (error) return note("Сервертэй холбогдож чадсангүй. Түр хүлээгээд хуудсаа дахин ачаална уу.");
  await db.auth.signOut({ scope: "local" });
  note(`${session.user.email} зөвшөөрсөн жагсаалтад алга. Fas-аас нэмүүлээрэй.`);
}

addEventListener("resize", layout);
start().catch(() => { show("login"); note("Тавиурыг ачаалж чадсангүй. Хуудсаа дахин ачаална уу."); });
