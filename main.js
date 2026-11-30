/* Abhyaas Institute of Learning — motion & interaction (site by Automixa) */
(() => {
  // ---- edit me ---------------------------------------------------------
  const CONFIG = {
    whatsapp: "916283894841", // full number with country code, digits only
    instagram: "https://www.instagram.com/abhyaasinstitute/",
  };
  // ----------------------------------------------------------------------

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  document.documentElement.classList.add("js");
  $("#yr").textContent = new Date().getFullYear();

  /* ---------------- WhatsApp links ---------------- */
  const wa = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  // every [data-wa] link (plan buttons, footer, floating button) opens WhatsApp with its message pre-filled
  $$("[data-wa]").forEach((a) => { a.href = wa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

  /* ---------------- smooth scroll ---------------- */
  let lenis = null, velocity = 0;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", (e) => { velocity = e.velocity; if (hasGsap) ScrollTrigger.update(); });
    if (hasGsap) { gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    lenis.stop();
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href"); if (id === "#") return;
    const el = id === "#top" ? document.body : $(id);
    if (!el) return; e.preventDefault(); closeMenu();
    lenis ? lenis.scrollTo(el, { offset: 0, duration: 1.4 }) : el.scrollIntoView({ behavior: "smooth" });
  }));

  /* ---------------- menu ---------------- */
  const menuBtn = $(".menu-btn"), menu = $(".menu");
  function closeMenu() { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-hidden", "true"); }
  menuBtn.addEventListener("click", () => {
    const open = !menu.classList.contains("open");
    menu.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", String(open)); menu.setAttribute("aria-hidden", String(!open));
  });

  /* ---------------- preloader ---------------- */
  let introDone = false;
  function intro() {
    if (introDone) return; introDone = true;
    document.body.classList.remove("is-loading");
    if (lenis) lenis.start();
    if (!hasGsap) { $("#loader").remove(); return; }
    gsap.timeline()
      .to("#loader", { yPercent: -100, duration: 0.9, ease: "expo.inOut", onComplete: () => $("#loader") && $("#loader").remove() })
      .from(".hero-title .line > span", { yPercent: 110, duration: 1, stagger: 0.08, ease: "expo.out" }, "-=0.35")
      .from(".hero-kicker", { opacity: 0, y: 16, duration: 0.8 }, "-=0.8")
      .from(".hero-foot > *", { opacity: 0, y: 20, duration: 0.8, stagger: 0.08 }, "-=0.7")
      .from(".nav", { y: -30, opacity: 0, duration: 0.8 }, "-=0.8");
  }
  if (hasGsap && !reduced) {
    const c = { v: 0 }, bar = $("#bar");
    gsap.to(c, { v: 100, duration: 1.8, ease: "power2.inOut",
      onUpdate: () => { $("#count").textContent = Math.round(c.v); bar.style.width = c.v + "%"; },
      onComplete: intro });
  } else intro();
  // safety net: never leave the loader up (e.g. a background tab pauses animation frames)
  setTimeout(() => { const l = $("#loader"); if (l && document.body.classList.contains("is-loading")) { intro(); } else if (l) { setTimeout(() => $("#loader") && $("#loader").remove(), 1500); } }, 4000);

  /* ---------------- contour lines (marching squares over animated noise) ---------------- */
  const perm = new Uint8Array(512); { const p = [...Array(256).keys()]; let s = 11; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
  const fade = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
  const h3 = (x, y, z) => perm[(perm[(perm[x & 255] + y) & 255] + z) & 255] / 255;
  function noise(x, y, z) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
    const a = lerp(lerp(h3(X, Y, Z), h3(X + 1, Y, Z), u), lerp(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v);
    const b = lerp(lerp(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), lerp(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v);
    return lerp(a, b, w);
  }
  function contours(canvas) {
    const ctx = canvas.getContext("2d"), light = canvas.classList.contains("light");
    let W, H, cols, rows, cell = 18, field, visible = false, last = 0, t = Math.random() * 10;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1; field = new Float32Array(cols * rows);
    };
    const draw = () => {
      const s = 0.0042;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * cell * s, y = j * cell * s;
        field[j * cols + i] = noise(x, y, t) * 0.65 + noise(x * 2.1, y * 2.1, t * 1.3) * 0.35;
      }
      ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1;
      for (let L = 1; L < 12; L++) {
        const lv = L / 12; ctx.beginPath();
        ctx.strokeStyle = L === 7 ? "rgba(0,159,226,.6)" : light ? "rgba(11,31,63,.14)" : "rgba(243,246,250,.12)";
        for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i], b = field[j * cols + i + 1], c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
          const idx = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
          if (idx === 0 || idx === 15) continue;
          const x = i * cell, y = j * cell;
          const T = [x + cell * (lv - a) / (b - a), y], R = [x + cell, y + cell * (lv - b) / (c - b)];
          const B = [x + cell * (lv - d) / (c - d), y + cell], Lp = [x, y + cell * (lv - a) / (d - a)];
          const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
          switch (idx) {
            case 1: case 14: seg(Lp, T); break; case 2: case 13: seg(T, R); break;
            case 3: case 12: seg(Lp, R); break; case 4: case 11: seg(R, B); break;
            case 5: seg(Lp, T); seg(R, B); break; case 6: case 9: seg(T, B); break;
            case 7: case 8: seg(Lp, B); break; case 10: seg(T, R); seg(Lp, B); break;
          }
        }
        ctx.stroke();
      }
    };
    const loop = (now) => {
      if (visible && now - last > 50) { t += reduced ? 0 : 0.004 + Math.min(Math.abs(velocity), 40) * 0.0006; draw(); last = now; }
      requestAnimationFrame(loop);
    };
    resize(); draw();
    new ResizeObserver(() => { resize(); draw(); }).observe(canvas);
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
    requestAnimationFrame(loop);
  }
  $$("canvas.contours").forEach(contours);

  /* ---------------- marquees (scroll-velocity aware) ---------------- */
  const marquees = $$(".marquees .mq-track").map((tr, i) => {
    const span = tr.firstElementChild; for (let k = 0; k < 3; k++) tr.appendChild(span.cloneNode(true));
    return { tr, span, x: 0, dir: i % 2 ? 1 : -1, speed: 0.5 + (i % 3) * 0.15 };
  });
  const mqLoop = () => {
    const boost = Math.min(Math.abs(velocity), 60) * 0.25;
    for (const m of marquees) {
      const w = m.span.offsetWidth; if (!w) continue;
      m.x += (m.speed + boost) * m.dir * (reduced ? 0 : 1);
      if (m.x <= -w) m.x += w; if (m.x > 0) m.x -= w;
      m.tr.style.transform = `translate3d(${m.x}px,0,0)`;
    }
    requestAnimationFrame(mqLoop);
  };
  requestAnimationFrame(mqLoop);

  /* ---------------- 3D open book with flipping pages ---------------- */
  const holder = $(".hero-3d");
  let heroProgress = 0;
  (function three() {
    if (!window.THREE) { holder.classList.add("no-gl"); return; }
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { holder.classList.add("no-gl"); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    holder.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 12);

    // --- page artwork: ruled notebook paper with a line of commerce on each page
    const NOTES = [
      ["Cash A/c", "Dr.", "To Capital A/c"],
      ["Assets =", "Liabilities", "+ Capital"],
      ["R · Y · G", "red → yellow", "→ green ✓"],
      ["Demand ↑", "Price ↑", "Supply ↑"],
      ["Planning →", "Controlling", "case study ✓"],
      ["Boards '27", "one more", "test day."],
    ];
    const texes = [];
    function drawPage(ctx, lines, flip) {
      const w = 512, h = 700;
      ctx.save(); if (flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      ctx.fillStyle = "#fbf8f1"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(0,159,226,.35)"; ctx.lineWidth = 2;
      for (let y = 110; y < h - 20; y += 38) { ctx.beginPath(); ctx.moveTo(26, y); ctx.lineTo(w - 26, y); ctx.stroke(); }
      ctx.strokeStyle = "rgba(229,72,77,.5)"; ctx.beginPath(); ctx.moveTo(78, 0); ctx.lineTo(78, h); ctx.stroke();
      ctx.fillStyle = "#125aa4"; ctx.font = 'italic 62px "Instrument Serif", Georgia, serif';
      lines.forEach((l, i) => ctx.fillText(l, 100, 176 + i * 114));
      ctx.fillStyle = "#ffd23f"; ctx.globalAlpha = .55; ctx.fillRect(96, 128 + 2 * 114, 230, 34); ctx.globalAlpha = 1;
      ctx.restore();
    }
    function pageTexture(lines, flip) {
      const c = document.createElement("canvas"); c.width = 512; c.height = 700;
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const paint = () => { drawPage(c.getContext("2d"), lines, flip); tex.needsUpdate = true; };
      paint(); texes.push(paint);
      return tex;
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => texes.forEach((p) => p()));

    const PW = 2.2, PH = 3, TH = 0.26;
    const navy = new THREE.MeshPhysicalMaterial({ color: 0x125aa4, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.3 });
    const sky = new THREE.MeshPhysicalMaterial({ color: 0x009fe2, roughness: 0.35, clearcoat: 0.8 });
    const edge = new THREE.MeshStandardMaterial({ color: 0xf3ecdc, roughness: 0.95 });
    const book = new THREE.Group();

    // covers + spine
    const cover = new THREE.BoxGeometry(PW + 0.08, PH + 0.14, 0.07);
    [-1, 1].forEach((s) => { const m = new THREE.Mesh(cover, navy); m.position.set(s * (PW / 2 + 0.03), 0, -TH - 0.035); book.add(m); });
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, PH + 0.14, 24, 1, false, Math.PI / 2, Math.PI), navy);
    spine.position.set(0, 0, -TH - 0.02); spine.rotation.z = 0; book.add(spine);
    // page blocks
    const block = new THREE.BoxGeometry(PW - 0.04, PH - 0.04, TH);
    [[-1, NOTES[0]], [1, NOTES[3]]].forEach(([s, lines]) => {
      const top = new THREE.MeshStandardMaterial({ map: pageTexture(lines, false), roughness: 0.9 });
      const m = new THREE.Mesh(block, [edge, edge, edge, edge, top, edge]);
      m.position.set(s * (PW / 2), 0, -TH / 2); book.add(m);
    });
    // flipping pages (pivot on the spine), bent by a quadratic curl
    const pages = [];
    const pw = PW - 0.08, ph = PH - 0.08, SEG = 24;
    [1, 2, 4, 5].forEach((n, i) => {
      const geo = new THREE.PlaneGeometry(pw, ph, SEG, 1); geo.translate(pw / 2, 0, 0);
      const base = Float32Array.from(geo.attributes.position.array);
      const front = new THREE.MeshStandardMaterial({ map: pageTexture(NOTES[n], false), roughness: 0.85, side: THREE.FrontSide });
      const back = new THREE.MeshStandardMaterial({ map: pageTexture(NOTES[(n + 3) % 6], true), roughness: 0.85, side: THREE.BackSide });
      const pivot = new THREE.Group();
      pivot.add(new THREE.Mesh(geo, front), new THREE.Mesh(geo, back));
      book.add(pivot);
      pages.push({ pivot, geo, base, i, theta: 0, bend: 0 });
    });

    // pencil
    const pencil = new THREE.Group();
    const yellow = new THREE.MeshPhysicalMaterial({ color: 0xffd23f, roughness: 0.4, clearcoat: 0.6 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 6), yellow); pencil.add(body);
    const wood = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0xe9c99a, roughness: 0.8 }));
    wood.position.y = -1.37; wood.rotation.x = Math.PI; pencil.add(wood);
    const lead = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 12), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.5 }));
    lead.position.y = -1.5; lead.rotation.x = Math.PI; pencil.add(lead);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.16, 20), new THREE.MeshPhysicalMaterial({ color: 0xc9ccd3, metalness: 0.9, roughness: 0.3 }));
    band.position.y = 1.28; pencil.add(band);
    const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 20), new THREE.MeshStandardMaterial({ color: 0xf08aa0, roughness: 0.7 }));
    eraser.position.y = 1.47; pencil.add(eraser);
    pencil.position.set(1.9, 1.6, 1.2); pencil.rotation.set(0.4, 0, -0.9);

    // R · Y · G orbs
    const orbs = [0xe5484d, 0xffd23f, 0x22b36b].map((c, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 32), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 1 }));
      m.userData.phase = (i / 3) * Math.PI * 2; return m;
    });

    const group = new THREE.Group();
    book.rotation.x = -0.82; book.rotation.z = 0.1;
    group.add(book, pencil, ...orbs);
    scene.add(group);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x0b1f3f, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(4, 6, 7); scene.add(key);
    const rim = new THREE.DirectionalLight(0x6fd3ff, 2.4); rim.position.set(-6, 3, -4); scene.add(rim);
    const fill = new THREE.PointLight(0xffffff, 16, 20); fill.position.set(-3, -3, 5); scene.add(fill);

    let visible = true, mx = 0, my = 0, rx = 0, ry = 0;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(holder);
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    const size = () => {
      const w = holder.clientWidth, h = holder.clientHeight; renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      const mobile = w < 760;
      group.userData.base = mobile ? 0.66 : w < 1100 ? 0.78 : 0.94;
      group.userData.x = mobile ? 0 : w < 1100 ? 1.7 : 2.2;
      group.userData.y = mobile ? 1.05 : 0;
    };
    size(); new ResizeObserver(size).observe(holder);

    const tri = (x) => 1 - Math.abs(2 * (x - Math.floor(x)) - 1);
    const ease = (x) => x * x * (3 - 2 * x);
    const clock = new THREE.Clock();
    let flipT = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, p = heroProgress;
      flipT += dt * (reduced ? 0 : 0.11 + Math.min(Math.abs(velocity), 50) * 0.006);
      // pages fan right → left, rest, then fan back
      for (const pg of pages) {
        const k = Math.min(1, Math.max(0, tri(flipT - pg.i * 0.045) * 1.7 - 0.35));
        const th = Math.PI * ease(k);
        const dth = th - pg.theta; pg.theta = th;
        pg.bend += ((dth > 0.0005 ? -1 : dth < -0.0005 ? 1 : 0) * Math.sin(th) * 0.55 - pg.bend) * 0.12;
        pg.pivot.rotation.y = -th;
        // keep the stacking order right on both sides
        pg.pivot.position.z = 0.003 + 0.004 * (th < Math.PI / 2 ? pages.length - pg.i : pg.i + 1);
        const pos = pg.geo.attributes.position;
        for (let v = 0; v < pos.count; v++) { const x = pg.base[v * 3]; pos.array[v * 3 + 2] = pg.bend * (x / pw) * (x / pw); }
        pos.needsUpdate = true; pg.geo.computeVertexNormals();
      }
      rx += ((my * 0.5) - rx) * 0.06; ry += ((mx * 0.8) - ry) * 0.06;
      group.rotation.x = rx + Math.sin(t * 0.6) * 0.04 + p * 0.5;
      group.rotation.y = ry + Math.sin(t * 0.4) * 0.12 + p * Math.PI * 0.9;
      group.position.x = group.userData.x || 0;
      group.position.y = (group.userData.y || 0) + Math.sin(t * 0.9) * 0.08 + p * 1.2;
      group.scale.setScalar((group.userData.base || 1) * (1 - p * 0.25));
      pencil.position.y = 1.6 + Math.sin(t * 1.1) * 0.12; pencil.rotation.y = t * 0.5;
      orbs.forEach((o) => { const a = t * 0.7 + o.userData.phase; o.position.set(Math.cos(a) * 2.9, Math.sin(a) * 0.9 - 0.6, Math.sin(a) * 1.4 + 0.4); });
      renderer.render(scene, camera);
    };
    tick();
  })();

  /* ---------------- contact form → WhatsApp (works without GSAP) ---------------- */
  $("#leadForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#f-name").value.trim(), cls = $("#f-class").value, sub = $("#f-subject").value, mode = $("#f-mode").value, note = $("#formNote");
    if (!name) { note.textContent = "Add the student's name so the team knows who's asking."; $("#f-name").focus(); return; }
    const msg = `Hi Abhyaas, I'm ${name} (${cls}). I'd like to book a free demo class for ${sub}. Mode: ${mode}.`;
    window.open(wa(msg), "_blank", "noopener");
    note.innerHTML = 'Opening WhatsApp… if nothing happens, call <a href="tel:+916283894841">62838 94841</a>.';
  });

  if (!hasGsap) { $$(".split").forEach((el) => (el.style.opacity = 1)); return; }

  /* ---------------- hero scroll progress ---------------- */
  ScrollTrigger.create({ trigger: ".hero", start: "top top", end: "bottom top", scrub: true, onUpdate: (s) => (heroProgress = s.progress) });
  gsap.to(".hero-copy", { yPercent: -40, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "60% top", scrub: true } });

  /* ---------------- statement: words light up ---------------- */
  $$(".split").forEach((el) => {
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return; if (/^\s+$/.test(part)) frag.append(part);
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.append(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(el);
    gsap.to($$(".w", el), { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 45%", scrub: true } });
  });
  gsap.from(".deva", { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".deva", start: "top 85%" } });
  const path = $(".scrawl path"); if (path) {
    const L = path.getTotalLength(); path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
    gsap.to(path, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".scrawl", start: "top 85%", end: "top 40%", scrub: true } });
  }
  $$("[data-count]").forEach((b) => {
    const o = { v: 0 }, to = +b.dataset.count, dec = +(b.dataset.dec || 0);
    gsap.to(o, { v: to, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: b, start: "top 85%" }, onUpdate: () => (b.textContent = o.v.toFixed(dec)) });
  });

  /* ---------------- section headings rise ---------------- */
  $$(".big").forEach((h) => gsap.from(h, { y: 80, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%" } }));

  /* ---------------- subjects ---------------- */
  const float = $(".svc-float"), floatTxt = $(".svc-float span");
  $$(".svc").forEach((li) => {
    li.style.setProperty("--c", li.dataset.color);
    li.addEventListener("mouseenter", () => { floatTxt.textContent = li.dataset.word; gsap.to(float, { scale: 1, duration: 0.4, ease: "back.out(2)" }); });
    li.addEventListener("mouseleave", () => gsap.to(float, { scale: 0, duration: 0.3 }));
  });
  const fx = gsap.quickTo(float, "x", { duration: 0.5, ease: "power3" }), fy = gsap.quickTo(float, "y", { duration: 0.5, ease: "power3" });
  addEventListener("pointermove", (e) => { fx(e.clientX + 90); fy(e.clientY - 40); });
  gsap.from(".svc", { y: 60, opacity: 0, stagger: 0.1, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: ".svc-list", start: "top 80%" } });

  /* ---------------- method faders ---------------- */
  const levels = [80, 92, 74, 66, 100];
  const deskTl = gsap.timeline({ scrollTrigger: { trigger: ".process", start: "top top", end: "+=160%", pin: ".process-pin", scrub: 0.6 } });
  $$(".ch").forEach((ch, i) => {
    deskTl.to($(".ch-knob", ch), { bottom: levels[i] + "%", ease: "power2.inOut", duration: 1 }, i * 0.6)
          .to($(".ch-fill", ch), { height: levels[i] + "%", ease: "power2.inOut", duration: 1 }, i * 0.6);
  });
  const mv = { v: 0 };
  deskTl.to(mv, { v: 100, ease: "none", duration: 3.4, onUpdate: () => { $(".meter-val").textContent = Math.round(mv.v) + "%"; $(".meter i").style.width = mv.v + "%"; } }, 0);

  /* ---------------- why + mentors ---------------- */
  gsap.from(".why-card", { y: 70, opacity: 0, rotate: (i) => (i % 2 ? 2 : -2), stagger: 0.08, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: ".why-grid", start: "top 82%" } });
  gsap.from(".mentor", { y: 90, opacity: 0, stagger: 0.14, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".mentor-grid", start: "top 80%" } });
  gsap.from(".note", { x: 60, opacity: 0, rotate: 6, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".note", start: "top 85%" } });

  /* ---------------- instagram: horizontal scroll ---------------- */
  const track = $(".work-track");
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".work", start: "top top", end: () => "+=" + dist(), pin: ".work-pin", scrub: 0.8, invalidateOnRefresh: true } });
  $$(".card").forEach((c, i) => gsap.set(c, { rotate: i % 2 ? 1.5 : -1.5 }));

  /* ---------------- classes & family ---------------- */
  gsap.from(".plan", { y: 100, opacity: 0, rotate: (i) => (i - 1) * 4, stagger: 0.12, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".plans", start: "top 80%" } });
  gsap.from(".wall figure", { y: 80, scale: 0.8, opacity: 0, rotate: (i) => (i % 2 ? 10 : -10), stagger: 0.07, duration: 0.9, ease: "back.out(1.6)", scrollTrigger: { trigger: ".wall", start: "top 85%" } });
  gsap.from(".foot-word", { yPercent: 60, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".footer", start: "top 90%" } });

  /* ---------------- contact marquee ---------------- */
  const big = $(".contact-big .mq-track"); { const sp = big.firstElementChild; for (let k = 0; k < 3; k++) big.appendChild(sp.cloneNode(true)); }
  gsap.to(big, { xPercent: -25, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom top", scrub: true } });

  /* ---------------- cursor + magnetic ---------------- */
  if (!touch) {
    const cur = $(".cursor"), dot = $(".cursor-dot"), ringEl = $(".cursor-ring"), label = $(".cursor-ring em");
    const dx = gsap.quickTo(dot, "x", { duration: 0.1 }), dy = gsap.quickTo(dot, "y", { duration: 0.1 });
    const rx2 = gsap.quickTo(ringEl, "x", { duration: 0.45, ease: "power3" }), ry2 = gsap.quickTo(ringEl, "y", { duration: 0.45, ease: "power3" });
    addEventListener("pointermove", (e) => { dx(e.clientX); dy(e.clientY); rx2(e.clientX); ry2(e.clientY); });
    $$(".card img, .card-txt").forEach((el) => {
      el.addEventListener("mouseenter", () => { label.textContent = "Watch"; cur.classList.add("big"); });
      el.addEventListener("mouseleave", () => cur.classList.remove("big"));
    });
    $$(".wall img").forEach((el) => {
      el.addEventListener("mouseenter", () => { label.textContent = "Family"; cur.classList.add("big"); });
      el.addEventListener("mouseleave", () => cur.classList.remove("big"));
    });
    $$(".magnetic").forEach((m) => {
      const mx = gsap.quickTo(m, "x", { duration: 0.4, ease: "power3" }), my = gsap.quickTo(m, "y", { duration: 0.4, ease: "power3" });
      m.addEventListener("pointermove", (e) => { const r = m.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.35); my((e.clientY - r.top - r.height / 2) * 0.35); });
      m.addEventListener("pointerleave", () => { mx(0); my(0); });
    });
  }

  /* ---------------- background colour per section (live positions) ---------------- */
  const root = document.documentElement, bgSecs = $$("[data-bg]");
  let curSec = null;
  const pickBg = () => {
    const mid = innerHeight * 0.5;
    for (const sec of bgSecs) {
      const r = sec.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        if (curSec !== sec) { curSec = sec; document.body.style.backgroundColor = sec.dataset.bg; document.body.style.color = sec.dataset.ink; root.style.setProperty("--bg", sec.dataset.bg); root.style.setProperty("--fg", sec.dataset.ink); }
        break;
      }
    }
  };
  addEventListener("scroll", pickBg, { passive: true }); addEventListener("resize", pickBg); pickBg();
  if (lenis) lenis.on("scroll", pickBg);
  ScrollTrigger.addEventListener("refresh", pickBg);

  addEventListener("load", () => ScrollTrigger.refresh());
})();
