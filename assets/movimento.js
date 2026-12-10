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

      main.querySelectorAll(".section h2, .cover-wrap img, .book-cover img, .collection-hero-cover").forEach((element) => {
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
