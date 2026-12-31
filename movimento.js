{
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const main = document.querySelector("main");

  if (main && typeof Element.prototype.animate === "function" && !preference.matches) {
    const easing = "cubic-bezier(.24, .65, .3, 1)";
    const activeAnimations = new Set();
    const textEntrance = [
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: 1, transform: "none" },
    ];
    const coverEntrance = [
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0)" },
    ];

    function play(element, keyframes, duration, delay = 0) {
      if (preference.matches) return;
      const animation = element.animate(keyframes, { duration, delay, easing, fill: "backwards" });
      activeAnimations.add(animation);
      const remove = () => activeAnimations.delete(animation);
      animation.finished.then(remove, remove);
    }

    const title = main.querySelector("h1");
    const hero = main.querySelector(".hero");
    const opening = hero ?? title;
    if (opening && opening.getBoundingClientRect().top >= -60) {
      const titleLines = title?.querySelectorAll(".title-line");
      if (titleLines?.length) {
        titleLines.forEach((line, index) => play(line, textEntrance, 1120, index * 250));
      } else if (title) {
        play(title, textEntrance, 1120);
      }

      const axis = hero?.querySelector(".axis");
      const featuredCover = hero?.querySelector(".hero-cover");
      if (axis) {
        play(axis, [
          { transform: "scaleX(0)" },
          { transform: "scaleX(1)" },
        ], 1180);
      }
      if (featuredCover) play(featuredCover, coverEntrance, 1480, 400);
    }

    let observer;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        const titles = entries.filter(({ isIntersecting, target }) => isIntersecting && target.matches("h2"));
        titles.forEach(({ target }) => {
          observer.unobserve(target);
          play(target, textEntrance, 980);
        });

        const covers = entries.filter(({ isIntersecting, target }) => isIntersecting && target.matches("img"));
        covers.forEach(({ target: image }, index) => {
          observer.unobserve(image);
          const delay = Math.min(index, 4) * 100;
          const reveal = () => {
            const { top, bottom } = image.getBoundingClientRect();
            if (image.naturalWidth > 0 && bottom > 0 && top <= innerHeight + 32) {
              play(image, coverEntrance, 1240, delay);
            }
          };
          if (image.complete) reveal();
          else image.addEventListener("load", reveal, { once: true });
        });
      }, { rootMargin: "0px 0px 32px 0px" });

      main.querySelectorAll(".section h2, .cover img").forEach((element) => {
        observer.observe(element);
      });
    }

    preference.addEventListener("change", ({ matches }) => {
      if (!matches) return;
      observer?.disconnect();
      activeAnimations.forEach((animation) => animation.cancel());
    });
  }
}


/* Seasonal snow overlay: 15 December through 6 January, Brasília time. */
(() => {
  const date = new Intl.DateTimeFormat("en-US", {timeZone:"America/Sao_Paulo",month:"numeric",day:"numeric"}).formatToParts(new Date());
  const month = Number(date.find(p => p.type === "month").value);
  const day = Number(date.find(p => p.type === "day").value);
  if (!((month === 12 && day >= 15) || (month === 1 && day <= 6))) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || document.getElementById("seasonal-snow")) return;
  const canvas = document.createElement("canvas");
  canvas.id = "seasonal-snow";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {position:"fixed",inset:"0",width:"100%",height:"100%",pointerEvents:"none",zIndex:"1000"});
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const toggle = document.getElementById("snow-toggle");
  let paused = false;
  document.body.append(canvas);
  let w, h, flakes, frame = 0, last = 0;
  const random = (a,b) => a + Math.random() * (b-a);
  // Each crystal has sixfold symmetry with independently randomized branching.
  function crystal() {
    const shape = new Path2D();
    const branches = Math.random() < .55 ? 2 : 3;
    const levels = Array.from({length:branches}, (_,i) => ({
      at: .33 + i * (.49 / branches) + random(-.04,.04),
      length: random(.17,.34), angle: random(.55,1.02)
    }));
    const hub = Math.random() < .4;
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      const x=Math.cos(a),y=Math.sin(a);
      shape.moveTo(0,0); shape.lineTo(x,y);
      for(const b of levels) {
        for(const side of [-1,1]) {
          const t=a+side*b.angle;
          shape.moveTo(x*b.at,y*b.at);
          shape.lineTo(x*b.at+Math.cos(t)*b.length,y*b.at+Math.sin(t)*b.length);
        }
      }
      if(hub) {
        shape.moveTo(x*.22,y*.22);
        shape.lineTo(Math.cos(a+Math.PI/3)*.22,Math.sin(a+Math.PI/3)*.22);
      }
    }
    return shape;
  }
  function resize() {
    w = innerWidth; h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    flakes = Array.from({length: Math.min(w < 650 ? 32 : 76, Math.max(20, Math.round(w/19)))}, () => ({
      x:random(0,w),y:random(0,h),r:random(4,11),speed:random(20,48),drift:random(-9,12),phase:random(0,Math.PI*2),alpha:random(.55,.95),shape:crystal(),rotation:random(0,Math.PI*2),spin:random(-.4,.4)
    }));
  }
  function draw(now) {
    const dt = last ? Math.min((now-last)/1000,.05) : 0;
    last = now;
    ctx.clearRect(0,0,w,h);
    for (const p of flakes) {
      p.y += p.speed*dt;
      p.x += (p.drift + Math.sin(now*.001+p.phase)*12)*dt;
      if (p.y > h+14) {p.y=-14;p.x=random(0,w);p.shape=crystal();}
      if (p.x < -14) p.x=w+14;
      if (p.x > w+14) p.x=-14;
      p.rotation += p.spin*dt;
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.rotation);
      ctx.scale(p.r,p.r);
      ctx.lineCap="round";ctx.lineJoin="round";
      ctx.strokeStyle="rgba(92,106,124,"+(p.alpha*.30)+")";
      ctx.lineWidth=2.0/p.r;ctx.stroke(p.shape);
      ctx.strokeStyle="rgba(255,255,255,"+p.alpha+")";
      ctx.lineWidth=1.15/p.r;ctx.stroke(p.shape);
      ctx.restore();
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame); last=0;
    canvas.hidden = motion.matches || paused;
    if (!document.hidden && !motion.matches && !paused) frame=requestAnimationFrame(draw);
    if (toggle) {
      toggle.hidden = motion.matches;
      toggle.textContent = paused ? "Ativar neve" : "Pausar neve";
    }
  }
  toggle?.addEventListener("click", () => {
    paused = !paused;
    sync();
  });
  resize();sync();
  addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",sync);
  motion.addEventListener("change",sync);
})();
