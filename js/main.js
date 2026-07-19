(() => {
  const heroSection = document.querySelector(".hero");
  const heroVideo = document.getElementById("hero-video");
  const title = document.getElementById("forge-title");
  const motto = document.querySelector(".motto");
  let heroDuration = 0;

  heroVideo.addEventListener("loadedmetadata", () => {
    heroDuration = heroVideo.duration;
  });

  document.querySelectorAll("video").forEach((v) => {
    v.addEventListener("error", () => {
      v.style.display = "none";
      const host = v.parentElement;
      if (host) host.style.background =
        "radial-gradient(ellipse 60% 50% at 50% 40%, #262626 0%, #141414 80%)";
    });
  });

  document.querySelectorAll(".program").forEach((p) => {
    const v = p.querySelector("video");
    p.addEventListener("mouseenter", () => v && v.isConnected && v.play().catch(() => {}));
    p.addEventListener("mouseleave", () => v && v.isConnected && v.pause());
  });

  function sectionProgress(el) {
    const rect = el.getBoundingClientRect();
    const total = rect.height - innerHeight;
    if (total <= 0) return 0;
    return Math.min(1, Math.max(0, -rect.top / total));
  }

  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  function updateHero(p) {
    if (heroDuration && Number.isFinite(heroDuration)) {
      const t = clamp01(p) * heroDuration * 0.98;
      if (Math.abs(heroVideo.currentTime - t) > 0.02) heroVideo.currentTime = t;
    }
    const punch = clamp01(p / 0.28);
    const ease = 1 - Math.pow(1 - punch, 4);
    title.style.transform = `scale(${3 - ease * 2})`;
    title.style.opacity = String(ease);
    motto.style.opacity = String(clamp01((p - 0.3) / 0.15));
    const fade = clamp01((p - 0.8) / 0.2);
    title.parentElement.style.opacity = String(1 - fade);
  }

  const philo = document.querySelector(".philosophy");
  const lines = [...document.querySelectorAll(".philo-line")];

  function updatePhilosophy(p) {
    const n = lines.length;
    lines.forEach((line, i) => {
      const slot = 1 / n;
      const local = (p - i * slot) / slot;
      if (local < -0.2 || local > 1.2) {
        line.style.opacity = "0";
        return;
      }
      const inT = clamp01(local / 0.35);
      const outT = i === n - 1 ? 0 : clamp01((local - 0.7) / 0.3);
      line.style.opacity = String(inT * (1 - outT));
      line.style.transform = `translateY(${(1 - inT) * 60 - outT * 40}px)`;
    });
  }

  const stats = [...document.querySelectorAll(".stat-n")];
  let countersDone = false;

  function runCounters() {
    if (countersDone) return;
    countersDone = true;
    const start = performance.now();
    const dur = 1600;
    const tick = (now) => {
      const t = clamp01((now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      stats.forEach((s) => {
        s.textContent = String(Math.round(Number(s.dataset.target) * ease));
      });
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && runCounters()),
    { threshold: 0.4 }
  );
  observer.observe(document.querySelector(".results-strip"));

  document.getElementById("signup-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = new FormData(e.target).get("name") || "athlete";
    document.getElementById("form-note").textContent =
      `NOTED, ${String(name).toUpperCase()}. WE'LL CALL YOU. BRING SHOES.`;
    e.target.reset();
  });

  const nav = document.getElementById("nav");
  const revealTargets = document.querySelectorAll(
    ".section-head, .coach, .tier, .quote-band blockquote, .visit-left, .visit-right, .stat"
  );
  revealTargets.forEach((el) => el.classList.add("reveal-up"));
  const revealObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObserver.unobserve(e.target);
        }
      }),
    { threshold: 0.15 }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));

  function frame() {
    updateHero(sectionProgress(heroSection));
    updatePhilosophy(sectionProgress(philo));
    nav.classList.toggle("visible", window.scrollY > innerHeight * 1.8);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  updateHero(0);

  window.__forge = {
    heroAt(p) {
      updateHero(p);
      return {
        duration: heroDuration,
        currentTime: heroVideo.currentTime,
        titleTransform: title.style.transform,
        titleOpacity: title.style.opacity,
      };
    },
    philoAt(p) {
      updatePhilosophy(p);
      return lines.map((l) => ({ text: l.textContent.slice(0, 22), opacity: l.style.opacity }));
    },
    counters() {
      runCounters();
      return stats.map((s) => s.textContent);
    },
  };
})();
