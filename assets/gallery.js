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
    document.querySelectorAll('.section-head, .hero-copy, .about-italprotein-lead, .lineup-artwork, .photo-story-content, .horeca-body, .detail-story-copy, .usage-grid, .business-grid').forEach(node => reveal.observe(node));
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
