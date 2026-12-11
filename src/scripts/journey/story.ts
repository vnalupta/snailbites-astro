/*
 * The journey page: smooth scrolling, the Begin intro, the rail, slide
 * reveals, and the line that draws itself as you scroll.
 * Ported from the squiggle-thread prototype, without GSAP: one
 * requestAnimationFrame loop drives Lenis, the line and the scroll effects.
 */
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import * as railStyles from "@/components/journey/journeyRail.css";
import {
  buildThreadPoints,
  lengthAtY,
  pointAt,
  sampleTable,
  smoothPath,
  type SampleTable,
  type SlideBox,
} from "@/scripts/journey/geometry";
import {
  ACTIVE_AT,
  DRIFT,
  FADE,
  FOLLOW,
  GLIDE,
  PEN,
  PHONE_WIDTH,
  REVEAL_AT,
} from "@/scripts/journey/settings";

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export function initJourney(): void {
  const root = document.documentElement;
  const page = document.querySelector<HTMLElement>("[data-journey]");
  const intro = document.querySelector<HTMLElement>("[data-journey-intro]");
  const introCopy = document.querySelector<HTMLElement>("[data-journey-intro-copy]");
  const cue = document.querySelector<HTMLElement>("[data-journey-cue]");
  const svg = document.querySelector<SVGSVGElement>("[data-journey-line]");
  const line = document.querySelector<SVGPathElement>("[data-journey-path]");
  const tip = document.querySelector<SVGGElement>("[data-journey-tip]");
  const sun = document.querySelector<HTMLElement>("[data-sun]");
  const rail = document.querySelector<HTMLElement>("[data-journey-rail]");
  const railList = document.querySelector<HTMLElement>("[data-journey-rail-list]");
  const slides = [...document.querySelectorAll<HTMLElement>("[data-journey-slide]")];
  const copies = slides.map((s) => s.querySelector<HTMLElement>("[data-journey-copy]"));
  if (!page || !intro || !introCopy || !cue || !svg || !line || !tip || !sun || !slides.length) {
    return;
  }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- smooth scrolling ---------- */
  const lenis = reduce ? null : new Lenis({ lerp: 0.1, smoothWheel: true });

  const glideTo = (target: HTMLElement | number) => {
    if (lenis) lenis.scrollTo(target, { duration: GLIDE, easing: easeInOutCubic, force: true });
    else if (typeof target === "number") window.scrollTo({ top: target });
    else target.scrollIntoView();
  };

  /* ---------- the intro: locked at the top until you begin ---------- */
  let started = false;

  const begin = (glide = true) => {
    if (started) return;
    started = true;
    root.removeAttribute("data-journey-locked");
    root.setAttribute("data-journey-started", "");
    lenis?.start();
    if (glide) glideTo(slides[0]!);
  };

  // A link straight to a slide (/journey#design-apis) skips the intro.
  const linked = location.hash ? slides.find((s) => `#${s.id}` === location.hash) : undefined;
  if (linked) {
    begin(false);
    requestAnimationFrame(() => linked.scrollIntoView());
  } else {
    try {
      history.scrollRestoration = "manual";
    } catch {
      // older browsers
    }
    window.scrollTo(0, 0);
    root.setAttribute("data-journey-locked", "");
    lenis?.stop();
  }

  intro.addEventListener("click", () => begin());
  window.addEventListener(
    "wheel",
    (e) => {
      if (!started && e.deltaY > 0) begin();
    },
    { passive: true },
  );
  window.addEventListener("keydown", (e) => {
    if (!started && ["ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
      e.preventDefault();
      begin();
    }
  });
  let touchY: number | null = null;
  window.addEventListener("touchstart", (e) => (touchY = e.touches[0]?.clientY ?? null), {
    passive: true,
  });
  window.addEventListener(
    "touchmove",
    (e) => {
      const y = e.touches[0]?.clientY;
      if (!started && touchY != null && y != null && touchY - y > 24) begin();
    },
    { passive: true },
  );

  /* ---------- the rail: one dot per slide ---------- */
  const dots = slides.map((slide) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.className = railStyles.link;
    link.href = `#${slide.id}`;
    link.setAttribute("aria-label", slide.dataset.title ?? "");
    const label = document.createElement("span");
    label.className = railStyles.label;
    label.textContent = slide.dataset.title ?? "";
    const dot = document.createElement("span");
    dot.className = railStyles.dot;
    link.append(label, dot);
    link.addEventListener("click", (e) => {
      e.preventDefault();
      begin(false);
      glideTo(slide);
    });
    li.appendChild(link);
    railList?.appendChild(li);
    return link;
  });

  let active = -1;
  const setActive = (i: number) => {
    if (i === active) return;
    active = i;
    dots.forEach((d, k) => {
      if (k === i) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
  };

  /* ---------- slide reveals: once, like the rest of the site ---------- */
  // Each line of a slide's copy rises in a little after the one before it.
  copies.forEach((copy) => {
    [...(copy?.children ?? [])].forEach((child, k) => {
      (child as HTMLElement).style.transitionDelay = `${k * 80}ms`;
    });
  });

  /* ---------- the line: measured after every layout change ---------- */
  let table: SampleTable | null = null;
  let drawn = 0; // length of line drawn so far, eased toward the target each frame
  let pageTop = 0;
  let boxes: { top: number; bottom: number }[] = [];

  const relBox = (el: Element) => {
    const p = page.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { left: r.left - p.left, top: r.top - p.top, width: r.width, height: r.height };
  };

  const buildLine = () => {
    const width = page.clientWidth;
    const height = page.offsetHeight;
    pageTop = page.getBoundingClientRect().top + window.scrollY;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.style.height = `${height}px`;

    // measure the cue where it sits at rest, not where the scroll fade has lifted it
    const lift = introCopy.style.transform;
    introCopy.style.transform = "";
    const c = relBox(cue);
    introCopy.style.transform = lift;

    const s = relBox(sun);
    const slideBoxes: SlideBox[] = slides.map((slide, i) => {
      // measure the copy where it sits at rest, not where the scroll drift has moved it
      const copy = copies[i];
      const drift = copy?.style.transform ?? "";
      if (copy) copy.style.transform = "";
      const box = relBox(slide);
      const copyBox = copy ? relBox(copy) : box;
      if (copy) copy.style.transform = drift;
      return {
        ...box,
        side: slide.dataset.side === "right" ? "right" : "left",
        copyBottom: copyBox.top + copyBox.height,
      };
    });
    boxes = slideBoxes.map((b) => ({ top: pageTop + b.top, bottom: pageTop + b.top + b.height }));

    const points = buildThreadPoints({
      width,
      small: width < PHONE_WIDTH,
      start: [c.left + c.width / 2, c.top],
      end: [s.left + s.width / 2, s.top],
      slides: slideBoxes,
    });
    line.setAttribute("d", smoothPath(points, { straightStart: true }));
    table = sampleTable(line);
    line.style.strokeDasharray = `${table.total} ${table.total}`;
    drawn = Math.min(drawn, table.total);
    render(true);
  };

  /* ---------- every frame ---------- */
  const render = (instant = false) => {
    if (!table) return;
    const vh = window.innerHeight;
    const y = window.scrollY;

    // the line follows the pen, which rides half way down the screen
    const target = started ? lengthAtY(table, y - pageTop + vh * PEN) : 0;
    drawn = instant || reduce ? target : drawn + (target - drawn) * FOLLOW;
    if (Math.abs(target - drawn) < 0.5) drawn = target;
    line.style.strokeDashoffset = String(table.total - drawn);

    // over the first stretch, the line fades in as the cue fades out
    const t = clamp(drawn / FADE);
    line.style.opacity = String(t);
    cue.style.opacity = String(1 - t);

    const [x, py] = pointAt(table, drawn);
    tip.setAttribute("transform", `translate(${x.toFixed(1)} ${py.toFixed(1)})`);
    const done = drawn >= table.total - 1;
    tip.toggleAttribute("data-on", started && drawn > 2 && !done);
    sun.toggleAttribute("data-lit", done);

    // the current slide is the one crossing ACTIVE_AT of the screen
    const mark = y + vh * ACTIVE_AT;
    const current = boxes.findIndex((b) => mark >= b.top && mark < b.bottom);
    if (current !== -1) setActive(current);
    rail?.toggleAttribute("data-on", started && y + vh * 0.8 >= (boxes[0]?.top ?? 0));

    // Reveal every slide whose top has reached REVEAL_AT of the screen. Checked
    // here rather than with an IntersectionObserver, which can miss slides
    // passed during a fast glide and leave them blank on the way back up.
    if (started) {
      boxes.forEach((b, i) => {
        const copy = copies[i];
        if (copy && !copy.hasAttribute("data-shown") && b.top <= y + vh * REVEAL_AT) {
          copy.setAttribute("data-shown", "");
        }
      });
    }

    if (reduce) return;

    // the intro lifts away as you leave it
    const leave = clamp(y / Math.max(1, intro.offsetHeight - vh * 0.3));
    introCopy.style.opacity = String(1 - leave);
    introCopy.style.transform = leave ? `translateY(${(-80 * leave).toFixed(1)}px)` : "";

    // each slide's copy drifts a little as it scrolls past
    copies.forEach((copy, i) => {
      const b = boxes[i];
      if (!copy || !b) return;
      const h = b.bottom - b.top;
      const p = clamp((y + vh - b.top) / (vh + h));
      copy.style.transform = `translateY(${(h * DRIFT * (1 - 2 * p)).toFixed(1)}px)`;
    });
  };

  if (lenis) {
    const frame = (time: number) => {
      lenis.raf(time);
      render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } else {
    window.addEventListener("scroll", () => render(true), { passive: true });
  }

  /* ---------- rebuild on load, font load and resize ---------- */
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildLine, 120);
  }).observe(page);
  window.addEventListener("load", buildLine);
  void document.fonts?.ready.then(buildLine);
  buildLine();
}
