{
  const header = document.querySelector('.site-header');
  const base = new URL('.', document.currentScript.src);
  header.insertAdjacentHTML('beforeend', `
    <section class="promo" id="kindle" aria-label="Publicidade da Amazon">
      <div class="promo-layout wrap">
        <div class="promo-slides" id="promo-slides">
          <a class="promo-slide promo-text-only promo-paperwhite promo-featured" href="https://www.amazon.com.br/dp/B0GV5VHTL6?tag=tiagosillosar-20" rel="sponsored" aria-describedby="kindle-disclosure">
            <span class="promo-copy"><b>Kindle Paperwhite</b><small>Audible, Kindle+ e Amazon Music Unlimited</small><span class="promo-offer">3 meses grátis para novos assinantes</span></span>
            <span class="promo-action">Ver condições na Amazon <span aria-hidden="true">↗</span></span>
          </a>
          <a class="promo-slide promo-text-only promo-lampada" href="https://www.amazon.com.br/dp/B0HKF7LH4C?tag=tiagosillosar-20" rel="sponsored" aria-describedby="kindle-disclosure" hidden>
            <span class="promo-copy"><b>Luz de leitura com clipe</b><small>LED recarregável para o livro</small></span>
            <span class="promo-action">Ver na Amazon <span aria-hidden="true">↗</span></span>
          </a>
          <a class="promo-slide promo-text-only promo-grafite" href="https://www.amazon.com.br/dp/B0G4SL3W21?th=1&amp;linkCode=ll2&amp;tag=tiagosillosar-20&amp;linkId=ec51364c521910f5a64e7579220911cb&amp;ref_=as_li_ss_tl" rel="sponsored" aria-describedby="kindle-disclosure" hidden>
            <span class="promo-copy"><b>Kindle de 16 GB Grafite</b><small>Leitor digital compacto</small></span>
            <span class="promo-action">Ver na Amazon <span aria-hidden="true">↗</span></span>
          </a>
          <a class="promo-slide promo-text-only promo-bibliocanto" href="https://www.amazon.com.br/dp/B0DCWZHNKK?tag=tiagosillosar-20" rel="sponsored" aria-describedby="kindle-disclosure" hidden>
            <span class="promo-copy"><b>Aparadores de livros Acrimet</b><small>Par transparente para a estante</small></span>
            <span class="promo-action">Ver na Amazon <span aria-hidden="true">↗</span></span>
          </a>
          <a class="promo-slide promo-text-only promo-colorsoft" href="https://www.amazon.com.br/dp/B0GV62167S?tag=tiagosillosar-20" rel="sponsored" aria-describedby="kindle-disclosure" hidden>
            <span class="promo-copy"><b>Kindle Colorsoft</b><small>Leitura em tela colorida</small></span>
            <span class="promo-action">Ver na Amazon <span aria-hidden="true">↗</span></span>
          </a>
          <a class="promo-slide promo-text-only promo-marcadores" href="https://www.amazon.com.br/dp/B00006JNO7?tag=tiagosillosar-20" rel="sponsored" aria-describedby="kindle-disclosure" hidden>
            <span class="promo-copy"><b>Marcadores de página Post-it</b><small>Flags azuis reposicionáveis</small></span>
            <span class="promo-action">Ver na Amazon <span aria-hidden="true">↗</span></span>
          </a>
          <a class="promo-slide promo-kandinsky" href="https://www.amazon.com.br/dp/B0H8YSZGMH?linkCode=ll2&amp;tag=tiagosillosar-20&amp;linkId=9d4c908e278df8b6d9001855141fedd8" rel="sponsored" aria-describedby="kindle-disclosure" hidden>
            <img class="promo-image" src="${new URL('capas/ponto-e-linha-sobre-o-plano.jpg?v=20261229', base).href}" alt="">
            <span class="promo-copy"><b>Ponto e Linha sobre o Plano</b><small>E-book de Wassily Kandinsky</small></span>
            <span class="promo-action">Ver na Amazon <span aria-hidden="true">↗</span></span>
          </a>
          <a class="promo-slide promo-tempestade" href="https://www.amazon.com.br/dp/B0H6QZNVRW?linkCode=ll2&amp;tag=tiagosillosar-20&amp;linkId=ddd21889503c8d93032cd459df2618f5" rel="sponsored" aria-describedby="kindle-disclosure" hidden>
            <img class="promo-image" src="${new URL('capas/a-tempestade.jpg', base).href}" alt="">
            <span class="promo-copy"><b>A Tempestade</b><small>E-book de William Shakespeare</small></span>
            <span class="promo-action">Ver na Amazon <span aria-hidden="true">↗</span></span>
          </a>
        </div>
        <div class="promo-side">
          <div class="promo-brand">
            <img class="promo-mark" src="${new URL('disponivel-na-amazon.png', base).href}" width="1500" height="228" alt="Disponível na Amazon">
            <small id="kindle-disclosure">Link patrocinado</small>
          </div>
          <div class="promo-controls" role="group" aria-label="Controles da publicidade" hidden>
            <button type="button" data-promo-prev aria-label="Propaganda anterior" aria-controls="promo-slides">‹</button>
            <button type="button" data-promo-toggle aria-label="Pausar propagandas" aria-controls="promo-slides"><span aria-hidden="true"></span></button>
            <button type="button" data-promo-next aria-label="Próxima propaganda" aria-controls="promo-slides">›</button>
          </div>
        </div>
        <span class="visually-hidden" data-promo-status aria-live="polite"></span>
      </div>
    </section>
`);
  const promo = header.querySelector('.promo');
  const slides = [...promo.querySelectorAll('.promo-slide')];
  const controls = promo.querySelector('.promo-controls');
  const toggle = promo.querySelector('[data-promo-toggle]');
  const status = promo.querySelector('[data-promo-status]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let paused = reducedMotion.matches;
  let timer;

  function schedule() {
    clearTimeout(timer);
    if (!paused && !document.hidden && !promo.matches(':hover, :focus-within')) {
      timer = setTimeout(() => advance(1), 6500);
    }
  }

  function advance(direction, announce = false) {
    slides[current].hidden = true;
    current = (current + direction + slides.length) % slides.length;
    slides[current].hidden = false;
    if (announce) status.textContent = slides[current].querySelector('b').textContent;
    schedule();
  }

  function setPaused(value) {
    paused = value;
    const label = paused ? 'Reproduzir propagandas' : 'Pausar propagandas';
    toggle.toggleAttribute('data-paused', paused);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    schedule();
  }

  promo.querySelector('[data-promo-prev]').addEventListener('click', () => advance(-1, true));
  promo.querySelector('[data-promo-next]').addEventListener('click', () => advance(1, true));
  toggle.addEventListener('click', () => setPaused(!paused));
  promo.addEventListener('pointerenter', schedule);
  promo.addEventListener('pointerleave', schedule);
  promo.addEventListener('focusin', schedule);
  promo.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', ({ matches }) => {
    if (matches) setPaused(true);
  });
  controls.hidden = false;
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--sticky-header-height', `${header.offsetHeight}px`);
  }).observe(header);
  setPaused(paused);
}
