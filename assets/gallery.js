// Match the new artwork while keeping the existing product and basket URLs.
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const jarAlt = en ? 'Proamina® 1 kg jar with a cherry-red lid and breakfast illustrations' : 'Barattolo Proamina® da 1 kg con tappo amarena e illustrazione della colazione';
  const boxAlt = en ? 'Upright Proamina® carton with square 5 g sachets in the fold-out tray at the bottom' : 'Scatola verticale Proamina® con bustine quadrate da 5 g nello sportellino aperto alla base';
  for (const photo of document.querySelectorAll('.pack-photo, .stand-photo')) {
    if (photo.src.endsWith('/barattolo-limone.webp')) photo.alt = jarAlt;
    if (photo.src.endsWith('/bustine-moka.webp')) photo.alt = boxAlt;
  }
  const counterPhotoAlt = en ? 'Proamina® carton on a café counter, with sachets dispensed through the lower front flap' : 'Dispenser in cartone Proamina® sul banco del bar con le bustine nello sportellino inferiore';
  const counterPhoto = `<img src="assets/img/proamina-banco.webp" width="1122" height="1402" alt="${counterPhotoAlt}" loading="lazy" decoding="async">`;
  const note = en ? 'Pull the lower flap towards you to form a tray. As you take a sachet, the next one slides down. The top stays closed.' : 'Tira verso di te lo sportellino in basso per formare una vaschetta. Man mano che prendi le bustine, le altre scendono. Il coperchio resta chiuso.';
  const recipes = document.querySelector('#main .recipes');
  if (recipes && !document.getElementById('anteprima')) {
    recipes.insertAdjacentHTML('beforebegin', `
      <section class="ip-preview" id="anteprima" aria-labelledby="ip-preview-title">
        <h2 id="ip-preview-title" class="visually">${en ? 'In development' : 'Progetti in sviluppo'}</h2>
        <article class="ip-counter">
          ${counterPhoto}
          <div>
            <h3>${en ? 'At the counter.' : 'Al banco.'}</h3>
            <p>${note}</p>
            <a class="ink-link" href="proamina-100-sachets${en ? '-en' : ''}.html">${en ? 'Explore the sachets' : 'Scopri le bustine'}</a>
          </div>
        </article>
        <article class="ip-spread">
          <img src="assets/img/nocciola-200g.webp" width="1122" height="1402" loading="lazy" decoding="async"
            alt="${en ? 'Nocciola 200 g jar prototype with a target of 50% protein on the label' : 'Prototipo del vasetto di Nocciola da 200 g con l’obiettivo del 50% di proteine in etichetta'}">
          <div>
            <h3>Nocciola.</h3>
            <p>${en ? 'We’re developing a hazelnut spread with Proamina® in a 200 g jar. Our target is 50% protein. We’ll check the final recipe to confirm the actual content.' : 'Crema alla nocciola con Proamina® in vasetto da 200 g. Puntiamo al 50% di proteine. Verificheremo il contenuto effettivo sulla ricetta finale.'}</p>
            <small>${en ? 'Preview · Not yet for sale' : 'Anteprima · Non ancora in vendita'}</small>
          </div>
        </article>
      </section>`);
  }
  const introCopy = document.querySelector('.pack-intro.tone-2 .pack-buy > p');
  if (introCopy) {
    introCopy.textContent = en ? 'Each carton holds 100 square 5 g sachets of Proamina®. The lower front flap folds out to turn the carton into a countertop dispenser.' : 'La scatola contiene 100 bustine quadrate da 5 g di Proamina®. Basta aprire lo sportellino alla base per usarla come dispenser da banco.';
  }
  const info = document.querySelector('#informazioni.spec');
  if (info && document.querySelector('.pack-intro.tone-2') && !info.classList.contains('ip-bar-info')) {
    info.classList.add('ip-bar-info');
    info.firstElementChild.insertAdjacentHTML('beforeend', `<figure>${counterPhoto}<figcaption>${note}</figcaption></figure>`);
  }
})();

(() => {
  'use strict';
  const qs = (selector) => document.querySelector(selector);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const en = document.documentElement.lang === 'en';
  const menu = qs('#menuToggle');
  const nav = qs('#navList');
  function closeMenu() {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
  if (menu && nav) {
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menu.focus();
      }
    });
    document.addEventListener('click', e => {
      if (!nav.contains(e.target) && !menu.contains(e.target)) closeMenu();
    });
  }

  if ('IntersectionObserver' in window && !reduce.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('enter-view');
        reveal.unobserve(entry.target);
      }
    }, {threshold: .05});
    document.querySelectorAll('[data-enter]').forEach(node => reveal.observe(node));
  }

  // Standard links and visible articles also work without scripts.
  const recipes = qs('.recipes');
  if (recipes) {
    const list = recipes.querySelector('.idea-tabs');
    const tabs = Array.from(list.querySelectorAll('a'));
    const articles = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    let current = 0;
    function select(i, focus = false) {
      current = (i + articles.length) % articles.length;
      tabs.forEach((tab, n) => {
        const selected = n === current;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        articles[n].setAttribute('aria-hidden', String(!selected));
        articles[n].inert = !selected;
      });
      if (focus) tabs[current].focus({preventScroll: true});
    }
    list.setAttribute('role','tablist');
    tabs.forEach((tab, i) => {
      tab.id = 'tab-' + tab.dataset.for;
      tab.setAttribute('role','tab');
      articles[i].setAttribute('role','tabpanel');
      articles[i].setAttribute('aria-labelledby',tab.id);
      tab.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        select(i);
      });
      tab.addEventListener('keydown', e => {
        const keys = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:tabs.length-1, ' ':i};
        if (!(e.key in keys)) return;
        e.preventDefault();
        select(keys[e.key],true);
      });
    });
    function fromLink() {
      const match = tabs.findIndex(tab => tab.hash === location.hash);
      if (match >= 0) select(match);
    }
    select(0);
    fromLink();
    window.addEventListener('hashchange', fromLink);
    recipes.classList.add('js-ready');
    let touch;
    recipes.addEventListener('pointerdown', e => {
      if (e.isPrimary && e.pointerType === 'touch' && !e.target.closest('a')) touch = e;
    });
    recipes.addEventListener('pointercancel', () => {touch = null;});
    recipes.addEventListener('pointerup', e => {
      if (!touch || !e.isPrimary) return;
      const x = e.clientX-touch.clientX, y = e.clientY-touch.clientY;
      touch = null;
      if (Math.abs(x) > Math.max(50, Math.abs(y)*1.5)) select(current+(x < 0 ? 1 : -1));
    });
  }
  const pause = qs('.ticker-control');
  if (pause) {
    const partners = pause.closest('.partners');
    const label = pause.textContent;
    const visibility = () => {pause.hidden = reduce.matches;};
    visibility();
    if (reduce.addEventListener) reduce.addEventListener('change',visibility);
    pause.addEventListener('click', () => {
      const paused = partners.classList.toggle('paused');
      pause.setAttribute('aria-pressed',String(paused));
      pause.textContent = paused ? (en ? 'Resume scrolling' : 'Riprendi scorrimento') : label;
    });
  }

  const cover = qs('.cover');
  if (!cover) return;
  const frames = Array.from(cover.querySelectorAll('.frame'));
  let current = 0;
  function show(step) {
    current = (current + step + frames.length) % frames.length;
    frames.forEach((frame, i) => frame.setAttribute('aria-hidden', String(i !== current)));
    cover.dataset.slide = current;
    cover.querySelector('.slide-counter b').textContent = String(current+1).padStart(2, '0');
  }
  cover.querySelectorAll('button[data-step]').forEach(button => {
    button.addEventListener('click', () => show(Number(button.dataset.step)));
  });
  cover.querySelector('.slide-controls').hidden = false;
  cover.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    show(e.key === 'ArrowLeft' ? -1 : 1);
  });
  let start;
  cover.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' && e.isPrimary) start = [e.clientX, e.clientY];
  });
  cover.addEventListener('pointercancel', () => {start = null;});
  cover.addEventListener('pointerup', e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) show(dx > 0 ? -1 : 1);
  });

  // Reuse the original video and source list, including future edits to the film.
  const scene = qs('#film');
  const video = scene.querySelector('video');
  const button = scene.querySelector('.film-toggle');
  const update = () => {
    const play = video.paused;
    button.setAttribute('aria-label', play ? (en ? 'Play video' : 'Riproduci video') : (en ? 'Pause video' : 'Pausa video'));
    button.innerHTML = '<svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24"><path d="' +
      (play ? 'M6 3L21 12L6 21Z' : 'M5 4H10V20H5ZM14 4H19V20H14Z') + '"/></svg>';
  };
  const playFilm = () => {
    scene.classList.remove('user-paused');
    scene.classList.add('explicit-play');
    video.play().catch(() => {scene.classList.remove('explicit-play'); update();});
  };
  button.hidden = false;
  update();
  video.addEventListener('play', () => {
    if (scene.classList.contains('user-paused')) video.pause();
    update();
  });
  video.addEventListener('pause', update);
  button.addEventListener('click', () => {
    if (video.paused) playFilm();
    else {
      scene.classList.add('user-paused');
      video.pause();
    }
  });
  qs('.watch-film').addEventListener('click', e => {
    e.preventDefault();
    scene.scrollIntoView({block:'center', behavior:reduce.matches ? 'instant' : 'smooth'});
    button.focus({preventScroll:true});
    video.currentTime = 0;
    playFilm();
  });
})();
