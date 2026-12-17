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
