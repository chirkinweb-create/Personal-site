document.querySelectorAll(".btn").forEach((btn) => {
  const setOrigin = (event) => {
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty("--x", `${event.clientX - rect.left}px`);
    btn.style.setProperty("--y", `${event.clientY - rect.top}px`);
  };

  btn.addEventListener("pointerenter", setOrigin);
  btn.addEventListener("pointerleave", setOrigin);
  btn.addEventListener("focus", () => {
    btn.style.removeProperty("--x");
    btn.style.removeProperty("--y");
  });
});

const SCRAMBLE_CHARS = "!@#$%^&*()_+-=[]{}|;:,.<>?/~░▒▓█▀▄■□▪▫●○◆◇◈◊※†‡";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scramble(el, duration = 600) {
  const target = el.dataset.text;
  const started = performance.now();
  cancelAnimationFrame(el._frame);

  const tick = (now) => {
    const progress = Math.min(1, (now - started) / duration);
    const reveal = Math.floor(progress * target.length);
    el.textContent = target
      .split("")
      .map((ch, i) => (i < reveal ? ch : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]))
      .join("");
    if (progress < 1) el._frame = requestAnimationFrame(tick);
  };

  el._frame = requestAnimationFrame(tick);
}

const tagTexts = [...document.querySelectorAll(".tags li")].map((li) => {
  const span = document.createElement("span");
  span.className = "tag-text";
  span.dataset.text = li.textContent.trim();
  span.textContent = span.dataset.text;
  li.replaceChildren(span);
  return span;
});

document.fonts.ready.then(() => {
  tagTexts.forEach((span) => {
    span.style.width = `${span.getBoundingClientRect().width}px`;
  });
  if (reduceMotion) return;
  const introEnd = 320 + 1300;
  tagTexts.forEach((span, i) => setTimeout(() => scramble(span, 1200), introEnd + i * 200));
});

function splitReveal(title) {
  const items = [];
  [...title.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/( +)/).forEach((part) => {
        if (!part) return;
        if (/^ +$/.test(part)) {
          title.insertBefore(document.createTextNode(part), node);
          return;
        }
        const word = document.createElement("span");
        word.className = "reveal-item";
        word.textContent = part;
        title.insertBefore(word, node);
        items.push(word);
      });
      node.remove();
    } else {
      node.classList.add("reveal-item");
      items.push(node);
    }
  });
  return items;
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

document.querySelectorAll("[data-reveal]").forEach((section) => {
  const title = section.querySelector("[data-reveal-text]");
  const after = section.querySelector("[data-reveal-after]");
  const roles = section.querySelector("[data-roles]");
  const track = section.querySelector("[data-reveal-track]");
  const items = splitReveal(title);

  if (reduceMotion) {
    items.forEach((el) => el.style.setProperty("--p", 1));
    roles?.classList.add("is-visible");
    return;
  }

  const titleShare = 0.8;
  let ticking = false;

  const update = () => {
    ticking = false;
    const rect = section.getBoundingClientRect();
    const range = track ? track.offsetHeight : rect.height - window.innerHeight;
    const progress = Math.min(1, Math.max(0, -rect.top / range));
    const reveal = Math.min(1, progress / titleShare) * items.length;
    items.forEach((el, i) => el.style.setProperty("--p", Math.min(1, Math.max(0, reveal - i)).toFixed(3)));
    const done = progress >= titleShare;
    after.classList.toggle("is-visible", done);
    roles?.classList.toggle("is-visible", done);
  };

  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
});

document.querySelectorAll("[data-roles]").forEach((group) => {
  const buttons = [...group.querySelectorAll(".role")];
  const activate = (target) => {
    buttons.forEach((btn) => {
      const active = btn === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-expanded", String(active));
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") activate(btn);
    });
    btn.addEventListener("focus", () => activate(btn));
    btn.addEventListener("click", () => activate(btn));
  });
});

const header = document.querySelector(".header");
const burger = header.querySelector(".burger");
const mobileMenu = window.matchMedia("(max-width: 640px)");

function toggleMenu(open) {
  header.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  document.documentElement.style.overflow = open ? "hidden" : "";
  document.querySelectorAll("body > :not(.header):not(script)").forEach((el) => {
    el.inert = open;
  });
}

burger.addEventListener("click", () => {
  header.classList.remove("is-away");
  toggleMenu(!header.classList.contains("is-open"));
});

header.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !header.classList.contains("is-open")) return;
  toggleMenu(false);
  if (!link.closest(".nav")) return;
  // После перехода к секции шапка уходит под неё, поэтому логотип и бургер гаснут вместе с меню.
  header.classList.add("is-away");
  setTimeout(() => header.classList.remove("is-away"), 750);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !header.classList.contains("is-open")) return;
  toggleMenu(false);
  burger.focus();
});

mobileMenu.addEventListener("change", (event) => {
  if (!event.matches) toggleMenu(false);
});

const scrollNav = document.querySelector(".scroll-nav");
const secondScreen = document.querySelector(".intro");
let navTicking = false;

window.addEventListener(
  "scroll",
  () => {
    if (navTicking) return;
    navTicking = true;
    requestAnimationFrame(() => {
      navTicking = false;
      scrollNav.classList.toggle("is-visible", secondScreen.getBoundingClientRect().top < window.innerHeight * 0.5);
    });
  },
  { passive: true }
);

// Переходы по якорям. Пока второй экран закреплён, страница прокручивается, а картинка стоит:
// при переходе мимо него этот участок пропускается, иначе прокрутка будто застревает.
const introSticky = secondScreen.querySelector(".intro-sticky");
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
let scrollFrame = 0;
let skipTimer = 0;

function cancelScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}

["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, cancelScroll, { passive: true }));

function smoothScrollTo(y) {
  cancelScroll();
  const start = window.scrollY;
  const target = Math.min(document.documentElement.scrollHeight - window.innerHeight, Math.max(0, y));
  if (reduceMotion) {
    window.scrollTo({ top: target, behavior: "instant" });
    return;
  }

  const pinStart = secondScreen.getBoundingClientRect().top + start;
  const pinEnd = pinStart + secondScreen.offsetHeight - introSticky.offsetHeight;
  const dir = Math.sign(target - start);
  const lo = Math.min(start, target);
  const hi = Math.max(start, target);
  const from = Math.max(pinStart, lo);
  const to = Math.min(pinEnd, hi);
  const skip = to > from ? to - from : 0;
  const cross = dir > 0 ? from - start : start - to;
  const distance = hi - lo - skip;
  const duration = Math.min(1100, 450 + distance * 0.12);
  const t0 = performance.now();
  let skipped = false;

  const step = (now) => {
    const t = Math.min(1, (now - t0) / duration);
    const v = easeInOut(t) * distance;
    const jump = skip && v >= cross;
    if (jump && !skipped) {
      skipped = true;
      secondScreen.classList.add("is-skipping");
      clearTimeout(skipTimer);
      skipTimer = setTimeout(() => secondScreen.classList.remove("is-skipping"), 900);
    }
    window.scrollTo({ top: start + dir * (v + (jump ? skip : 0)), behavior: "instant" });
    scrollFrame = t < 1 ? requestAnimationFrame(step) : 0;
  };
  scrollFrame = requestAnimationFrame(step);
}

const cleanUrl = location.pathname + location.search;
if (location.hash === "#top") history.replaceState(null, "", cleanUrl);

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  const hash = link?.getAttribute("href");
  if (!hash || hash === "#" || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  const toTop = hash === "#top";
  if (location.hash !== (toTop ? "" : hash)) history.pushState(null, "", toTop ? cleanUrl : hash);
  // #top is sticky, so its rect always reads as "already here"
  smoothScrollTo(toTop ? 0 : target.getBoundingClientRect().top + window.scrollY);
});

document.querySelectorAll("[data-scroll]").forEach((btn) => {
  btn.addEventListener("click", () => {
    smoothScrollTo(btn.dataset.scroll === "top" ? 0 : document.documentElement.scrollHeight);
  });
});

const works = [...document.querySelectorAll(".work")];
const tilt = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tilt")) || 6;

works.forEach((work, i) => {
  work.style.setProperty("--reveal-delay", `${(i % 2) * 110}ms`);
  const media = work.querySelector(".work-media");
  if (reduceMotion) return;

  media.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = media.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    work.classList.add("is-tilting");
    media.style.setProperty("--ry", `${(x / rect.width - 0.5) * 2 * tilt}deg`);
    media.style.setProperty("--rx", `${(0.5 - y / rect.height) * 2 * tilt}deg`);
  });

  media.addEventListener("pointerleave", () => {
    work.classList.remove("is-tilting");
    media.style.removeProperty("--rx");
    media.style.removeProperty("--ry");
  });
});

if (reduceMotion) {
  works.forEach((work) => work.classList.add("is-visible"));
} else {
  const worksObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        worksObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );
  works.forEach((work) => worksObserver.observe(work));
}

document.querySelectorAll("[data-process]").forEach((section) => {
  const grid = section.querySelector(".steps");
  const steps = [...grid.querySelectorAll(".step")];
  const svg = section.querySelector(".steps-line");
  const trackPath = svg.querySelector(".steps-track");
  const line = svg.querySelector(".steps-progress");
  const head = svg.querySelector(".steps-head");
  const end = svg.querySelector(".steps-end");
  let total = 0;
  let stations = [];

  // Змейка через метки карточек: ряды по очереди слева направо и справа налево,
  // повороты — в боковом отступе секции.
  const layout = () => {
    const origin = svg.getBoundingClientRect();
    const width = grid.getBoundingClientRect().right - origin.left;
    const out = parseFloat(getComputedStyle(section).paddingLeft) / 2;
    const rows = [];

    steps.forEach((el) => {
      const r = el.getBoundingClientRect();
      const tag = el.querySelector(".step-tag").getBoundingClientRect();
      const item = {
        el,
        left: r.left - origin.left,
        right: r.right - origin.left,
        top: r.top - origin.top,
        y: tag.top - origin.top + tag.height / 2,
        tagX: tag.left - origin.left + tag.width / 2,
      };
      const row = rows.find((row) => Math.abs(row.top - item.top) < 4);
      if (row) row.items.push(item);
      else rows.push({ top: item.top, y: item.y, items: [item] });
    });
    rows.sort((a, b) => a.top - b.top);

    const pts = [];
    const lengths = new Map();
    let len = 0;
    const go = (x, y) => {
      const prev = pts.at(-1);
      if (prev) len += Math.abs(x - prev[0]) + Math.abs(y - prev[1]);
      pts.push([x, y]);
    };

    rows.forEach((row, k) => {
      const ltr = k % 2 === 0;
      row.items.sort((a, b) => (ltr ? a.left - b.left : b.left - a.left));
      if (k === 0) go(row.items[0].tagX, row.y);
      else go(pts.at(-1)[0], row.y);
      const startX = pts.at(-1)[0];
      row.items.forEach((item, i) => {
        lengths.set(item.el, k === 0 && i === 0 ? 0 : len + Math.abs((ltr ? item.left : item.right) - startX));
      });
      const last = row.items.at(-1);
      if (k === rows.length - 1) {
        const num = last.el.querySelector(".step-num").getBoundingClientRect();
        const endX = ltr ? num.left - origin.left - 10 : num.right - origin.left + 10;
        go(endX, row.y);
        end.setAttribute("cx", endX);
        end.setAttribute("cy", row.y);
      }
      else go(ltr ? width + out : -out, row.y);
    });

    const radius = Math.min(16, out);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i - 1];
      const [cx, cy] = pts[i];
      const [nx, ny] = pts[i + 1];
      const r = Math.min(radius, Math.hypot(cx - px, cy - py) / 2, Math.hypot(nx - cx, ny - cy) / 2);
      const a = [cx - Math.sign(cx - px) * r, cy - Math.sign(cy - py) * r];
      const b = [cx + Math.sign(nx - cx) * r, cy + Math.sign(ny - cy) * r];
      d += ` L${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}`;
    }
    d += ` L${pts.at(-1)[0]},${pts.at(-1)[1]}`;

    trackPath.setAttribute("d", d);
    line.setAttribute("d", d);
    total = line.getTotalLength();
    const scale = len ? total / len : 0;
    stations = steps.map((el) => lengths.get(el) * scale);
    line.style.strokeDasharray = `${total} ${total}`;
  };

  if (reduceMotion) {
    steps.forEach((el) => el.classList.add("is-active"));
    end.classList.add("is-active");
    new ResizeObserver(layout).observe(grid);
    return;
  }

  // Линия не прилипает к скроллу, а догоняет его с задержкой: чем больше SNAKE_LAG, тем медленнее.
  const SNAKE_LAG = 900;
  let target = 0;
  let current = 0;
  let last = 0;
  let frame = 0;

  const measure = () => {
    const vh = window.innerHeight;
    const g = grid.getBoundingClientRect();
    // Старт — когда верх сетки на 80% окна; конец — когда низ сетки на 85%, но не позже конца страницы.
    const lastTop = g.top - (document.documentElement.scrollHeight - vh - window.scrollY);
    const endTop = Math.max(vh * 0.85 - g.height, lastTop);
    target = clamp01((vh * 0.8 - g.top) / Math.max(1, vh * 0.8 - endTop));
  };

  const draw = () => {
    const drawn = current * total;
    line.style.strokeDashoffset = total - drawn;
    const point = line.getPointAtLength(drawn);
    head.setAttribute("cx", point.x);
    head.setAttribute("cy", point.y);
    const done = current > 0.999;
    head.style.opacity = done ? 0 : 1;
    steps.forEach((el, i) => el.classList.toggle("is-active", drawn >= stations[i] - 0.5));
    end.classList.toggle("is-active", done);
  };

  const tick = (now) => {
    const dt = Math.min(64, now - last);
    last = now;
    current += (target - current) * (1 - Math.exp(-dt / (SNAKE_LAG / 4)));
    if (Math.abs(target - current) < 0.0005) current = target;
    draw();
    frame = current === target ? 0 : requestAnimationFrame(tick);
  };

  const request = () => {
    measure();
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const relayout = () => {
    layout();
    request();
  };

  new ResizeObserver(relayout).observe(grid);
  document.fonts.ready.then(relayout);
  window.addEventListener("scroll", request, { passive: true });
  relayout();
});

document.querySelectorAll("[data-contact]").forEach((section) => {
  const card = section.firstElementChild;
  if (reduceMotion) return;
  const root = getComputedStyle(document.documentElement);
  const minScale = parseFloat(root.getPropertyValue("--contact-scale")) || 0.7;
  const maxRadius = parseFloat(root.getPropertyValue("--radius-contact")) || 80;
  let ticking = false;

  const update = () => {
    ticking = false;
    const p = clamp01(1 - section.getBoundingClientRect().top / window.innerHeight);
    card.style.transform = p >= 1 ? "none" : `scale(${minScale + (1 - minScale) * p})`;
    card.style.borderRadius = `${maxRadius * (1 - p)}px`;
    section.dispatchEvent(new Event("contact:scale"));
  };
  const request = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
});

// Позицию нужно мерить уже после масштабирования карточки: пересчитываем по событию contact:scale
document.querySelectorAll("[data-dock]").forEach((dock) => {
  let ticking = false;

  const update = () => {
    ticking = false;
    const navBottom = window.innerHeight - parseFloat(getComputedStyle(scrollNav).bottom);
    const lift = Math.max(0, navBottom - dock.getBoundingClientRect().bottom);
    const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    scrollNav.style.setProperty("--lift", `${-lift}px`);
    scrollNav.classList.toggle("is-end", lift > 0 || left < 8);
  };
  const request = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  request();
  dock.closest("[data-contact]")?.addEventListener("contact:scale", update);
  document.fonts.ready.then(request);
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
});

const toast = document.querySelector("[data-toast]");
let toastTimer;

function showToast(text) {
  toast.querySelector("[data-toast-text]").textContent = text;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

// Запасной способ, если браузер не дал доступ к Clipboard API
function copyFallback(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;opacity:0;pointer-events:none";
  document.body.append(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  field.remove();
  return ok;
}

document.querySelectorAll("[data-copy]").forEach((link) => {
  link.addEventListener("click", async (event) => {
    event.preventDefault();
    const text = link.dataset.copy;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = copyFallback(text);
    }
    if (ok) showToast("Почта скопирована");
    else window.location.href = link.href;
  });
});
