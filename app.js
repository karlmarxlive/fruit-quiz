const C = window.CONTENT;
const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
};

function settleMotion(node) {
  const stop = (e) => {
    if (e.target !== node) return;
    node.removeEventListener("animationend", stop);
    node.classList.remove("enter");
    node.style.animation = "none";
    node.style.transform = "none";
  };
  node.addEventListener("animationend", stop);
}

function show(id) {
  document.querySelectorAll(".screen").forEach((s) => {
    s.classList.remove("active");
    s.style.animation = "";
    s.style.transform = "";
  });
  const screen = $(id);
  screen.classList.add("active");
  settleMotion(screen);
  window.scrollTo(0, 0);
}

function buzz(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

function spawnFloaters() {
  const fruits = ["🍓", "🍍", "🍌", "🥝", "🍉", "🍑", "🍋", "🍇", "🍒", "🥥"];
  const box = document.querySelector(".floaters");
  for (let i = 0; i < 12; i++) {
    const s = el("span", "", fruits[i % fruits.length]);
    s.style.left = Math.random() * 92 + "%";
    s.style.top = Math.random() * 92 + "%";
    s.style.animationDelay = -Math.random() * 9 + "s";
    s.style.fontSize = 28 + Math.random() * 30 + "px";
    box.appendChild(s);
  }
}

// Start
function initStart() {
  $("start-sticker").textContent = C.start.sticker;
  $("start-title").textContent = C.start.title;
  $("start-btn").textContent = C.start.button;
  $("start-btn").onclick = () => {
    buzz(20);
    current = 0;
    show("quiz");
    renderQuestion();
  };
}

// Quiz
let current = 0;
let locked = false;

function renderQuestion() {
  const q = C.questions[current];
  const card = $("question-card");
  card.classList.remove("leave", "enter");
  card.style.animation = "";
  card.style.transform = "";
  void card.offsetWidth;
  card.classList.add("enter");
  settleMotion(card);

  $("q-num").textContent = `Вопрос ${current + 1} из ${C.questions.length}`;
  $("q-text").textContent = q.text;

  const pct = q.progress ?? Math.round(((current + 1) / C.questions.length) * 100);
  $("progress-fill").style.width = Math.min(pct, 100) + "%";
  const label = $("progress-label");
  label.textContent = pct + "%";
  const prev = current > 0 ? C.questions[current - 1].progress ?? 0 : 0;
  label.classList.toggle("weird", pct > 100 || pct < prev);

  const box = $("options");
  box.innerHTML = "";
  locked = false;

  if (q.input) {
    const form = el("form", "answer-form");
    const input = el("input", "text-answer");
    input.type = "text";
    input.name = "answer";
    input.autocomplete = "off";
    input.enterKeyHint = "done";
    input.placeholder = q.input.placeholder || "";
    const btn = el("button", "btn");
    btn.type = "submit";
    btn.textContent = q.input.button || "Готово";
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!input.value.trim()) {
        input.focus();
        input.classList.remove("need-text");
        input.style.animation = "";
        input.style.transform = "";
        void input.offsetWidth;
        input.classList.add("need-text");
        input.addEventListener(
          "animationend",
          () => {
            input.classList.remove("need-text");
            input.style.animation = "none";
            input.style.transform = "none";
          },
          { once: true }
        );
        return;
      }
      answer(btn);
    });
    form.append(input, btn);
    box.appendChild(form);
  } else {
    q.options.forEach((text) => {
      const b = el("button", "option");
      b.textContent = text;
      b.onclick = () => answer(b);
      box.appendChild(b);
    });
  }
}

function answer(btn) {
  if (locked) return;
  locked = true;
  btn.classList.add("picked");
  buzz(15);

  const r = $("reaction");
  r.textContent = C.reactions[Math.floor(Math.random() * C.reactions.length)];
  r.classList.remove("show");
  void r.offsetWidth;
  r.classList.add("show");

  setTimeout(() => {
    const card = $("question-card");
    card.style.animation = "";
    card.style.transform = "";
    card.classList.add("leave");
  }, 550);
  setTimeout(() => {
    current++;
    if (current < C.questions.length) renderQuestion();
    else runAnalysis();
  }, 900);
}

// Analysis
const SPIN_FRUITS = ["🥭", "🍓", "🍍", "🍌", "🥝", "🍉", "🍑", "🍋", "🍇", "🍒", "🥥", "🍎", "🍐", "🍊", "🫐"];

function runAnalysis() {
  show("analysis");
  const spinner = document.querySelector("#analysis .spinner");
  let n = 0;
  spinner.textContent = SPIN_FRUITS[0];
  spinner.onanimationiteration = () => {
    n = (n + 1) % SPIN_FRUITS.length;
    spinner.textContent = SPIN_FRUITS[n];
  };
  const text = $("analysis-text");
  const fill = $("analysis-fill");
  fill.style.width = "0";
  requestAnimationFrame(() => requestAnimationFrame(() => (fill.style.width = "100%")));

  const step = 1000;
  C.analysis.forEach((msg, i) => setTimeout(() => (text.textContent = msg), i * step));
  setTimeout(runReveal, C.analysis.length * step + 300);
}

// Reveal
function runReveal() {
  show("reveal");
  $("reveal-title").textContent = C.reveal.title;
  $("reveal-subtitle").textContent = C.reveal.subtitle;
  $("reveal-btn").textContent = C.reveal.button;
  $("reveal-btn").onclick = () => {
    renderLanding();
    show("landing");
  };
  buzz([80, 60, 80, 60, 200]);
  mangoConfetti();
}

function mangoConfetti() {
  if (!window.confetti) return;
  const mango = confetti.shapeFromText ? confetti.shapeFromText({ text: "🥭", scalar: 2.2 }) : null;
  const colors = ["#FFB627", "#FF7A1A", "#FF4F79", "#3DDC84"];
  const burst = (x) =>
    confetti({ particleCount: 70, spread: 80, startVelocity: 55, origin: { x, y: 0.75 }, colors });
  burst(0.2);
  burst(0.8);
  if (mango) {
    setTimeout(() => confetti({ shapes: [mango], scalar: 2.2, particleCount: 30, spread: 120, origin: { y: 0.5 } }), 250);
  }
}

// Landing
function videoHtml(url) {
  const yt = url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  if (yt) return `<iframe src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen allow="autoplay; encrypted-media"></iframe>`;
  return `<video src="${url}" controls playsinline preload="metadata"></video>`;
}

function renderLanding() {
  const L = C.landing;
  const root = $("landing");
  root.innerHTML = `
    <section class="hero">
      <span class="sticker tilt-r">${L.eyebrow}</span>
      <h1>${L.title}</h1>
      <span class="hero-mango">🥭</span>
      <p>${L.text}</p>
    </section>

    <section>
      <h2>${L.qualitiesTitle}</h2>
      <div class="qualities">
        ${L.qualities.map(([e, t]) => `<div class="quality"><span class="emoji">${e}</span>${t}</div>`).join("")}
      </div>
    </section>

    <section>
      <h2>${L.statsTitle}</h2>
      <div class="stats">
        ${L.stats.map(([v, t]) => `<div class="stat"><span class="stat-value">${v}</span>${t}</div>`).join("")}
      </div>
    </section>

    <section>
      <h2>${L.reviewsTitle}</h2>
      <div class="reviews">
        ${L.reviews.map(([who, t, n = 5]) => `<div class="review"><div class="stars">${"★".repeat(n)}</div><p>«${t}»</p><b>— ${who}</b></div>`).join("")}
      </div>
    </section>

    <section>
      <h2>${L.compatTitle}</h2>
      <div class="compat">
        ${L.compat
          .map(
            ([e, name, pct, note]) => `
          <div class="compat-row">
            <span class="emoji">${e}</span>
            <div><b>${name}</b> — ${pct}%<div class="meter"><div style="width:${pct}%"></div></div></div>
            <small>${note}</small>
          </div>`
          )
          .join("")}
      </div>
    </section>

    <section>
      <h2>${L.videoTitle}</h2>
      <div class="video-box ${L.videoUrl ? "" : "placeholder"}">
        ${L.videoUrl ? videoHtml(L.videoUrl) : L.videoPlaceholder}
      </div>
    </section>

    <section class="final">
      <h2>${L.finalTitle}</h2>
      <p>${L.finalText}</p>
      <h3 class="final-video-title">${L.finalVideoTitle}</h3>
      <div class="video-box ${L.finalVideoUrl ? "" : "placeholder"}">
        ${L.finalVideoUrl ? videoHtml(L.finalVideoUrl) : L.finalVideoPlaceholder}
      </div>
    </section>

    <section class="restart">
      <button class="btn" id="restart-btn">${L.restart}</button>
      <p class="footnote">${L.restartNote}</p>
    </section>
  `;
  $("restart-btn").onclick = () => show("start");
}

spawnFloaters();
initStart();
