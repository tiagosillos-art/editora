{
  const shelf = document.querySelector(".hero-shelf");
  const stage = shelf.querySelector(".shelf-stage");
  const books = [...shelf.querySelectorAll(".shelf-book")];
  const controls = shelf.querySelector(".shelf-controls");
  const caption = shelf.querySelector(".shelf-title");
  const status = shelf.querySelector(".shelf-status");
  const toggle = shelf.querySelector("[data-shelf-toggle]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 5000;

  let current = 0;
  let timer;
  let autoplay = !reducedMotion.matches;
  let onScreen = !("IntersectionObserver" in window);
  let hovered = stage.matches(":hover");

  function render(announce = false) {
    const middle = Math.floor(books.length / 2);
    books.forEach((book, index) => {
      const slot = (index - current + books.length + middle) % books.length - middle;
      book.dataset.slot = slot;
      book.inert = slot !== 0;
    });
    const title = books[current].querySelector("img").alt;
    caption.textContent = title;
    caption.title = title;
    if (announce) status.textContent = title;
  }

  function schedule() {
    clearTimeout(timer);
    if (autoplay && onScreen && !hovered && !stage.matches(":focus-within") &&
        !controls.matches(":focus-within") && !document.hidden) {
      timer = setTimeout(() => step(1, false), interval);
    }
  }

  function step(direction, announce) {
    stage.classList.add("is-rotating");
    current = (current + direction + books.length) % books.length;
    render(announce);
    schedule();
  }

  function setAutoplay(value) {
    autoplay = value;
    const action = autoplay ? "Pausar estante" : "Reproduzir estante";
    toggle.dataset.rotation = autoplay ? "on" : "off";
    toggle.setAttribute("aria-label", action);
    toggle.title = action;
    schedule();
  }

  shelf.querySelector("[data-shelf-prev]").addEventListener("click", () => step(-1, true));
  shelf.querySelector("[data-shelf-next]").addEventListener("click", () => step(1, true));
  toggle.addEventListener("click", () => setAutoplay(!autoplay));

  stage.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    hovered = true;
    schedule();
  });
  stage.addEventListener("pointerleave", () => {
    hovered = false;
    schedule();
  });
  stage.addEventListener("focusin", schedule);
  stage.addEventListener("focusout", () => queueMicrotask(schedule));
  controls.addEventListener("focusin", schedule);
  controls.addEventListener("focusout", () => queueMicrotask(schedule));
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", ({ matches }) => {
    if (matches) setAutoplay(false);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= .3;
      schedule();
    }, { threshold: .3 });
    observer.observe(stage);
  }

  render();
  controls.hidden = false;
  setAutoplay(autoplay);
}
