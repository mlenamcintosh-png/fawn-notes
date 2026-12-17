(() => {
  const byId = id => document.getElementById(id);
  const preference = byId('fawn-appearance');
  const themeKey = 'fawn-appearance-v1';
  try { preference.value = localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'; } catch {}
  function theme() {
    document.documentElement.dataset.fawnTheme = preference.value;
  }
  preference.addEventListener('change', () => {
    theme();
    try { localStorage.setItem(themeKey,preference.value); } catch {}
  });
  theme();

  const pages = [...document.querySelectorAll('[data-dispatch-page]')];
  const prev = byId('dispatch-prev');
  const next = byId('dispatch-next');
  const contents = [...document.querySelectorAll('[data-dispatch-jump]')];
  let page = 0;
  function showPaper(direction = 0) {
    page = Math.max(0,Math.min(page+direction,pages.length-1));
    pages.forEach((leaf,index) => {
      leaf.hidden = index !== page;
      if (index === page && direction && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        leaf.animate([{transform:'perspective(900px) rotateY('+(-20*Math.sign(direction))+'deg)',opacity:.45},
          {transform:'perspective(900px) rotateY(0)',opacity:1}],{duration:360,easing:'ease-out'});
      }
    });
    prev.disabled = page === 0;
    next.disabled = page === pages.length-1;
    if (direction === 1 && next.disabled) prev.focus({preventScroll:true});
    if (direction === -1 && prev.disabled) next.focus({preventScroll:true});
    for (const button of contents) {
      if (Number(button.dataset.dispatchJump) === page) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
    byId('dispatch-page-number').textContent = 'Page '+(page+1)+' of '+pages.length;
  }
  for (const button of contents) {
    button.addEventListener('click', () => {
      showPaper(Number(button.dataset.dispatchJump) - page);
      button.focus({preventScroll:true});
    });
  }
  prev.addEventListener('click',() => showPaper(-1));
  next.addEventListener('click',() => showPaper(1));
  showPaper();

  const dock = byId('fawn-music-player');
  const frameHolder = byId('fawn-youtube-frame');
  byId('fawn-music-app').addEventListener('click',() => {
    if (!frameHolder.firstChild) {
      const video = document.createElement('iframe');
      video.src = 'https://www.youtube.com/embed/videoseries?list=PLf15guKA2jus&autoplay=1&loop=1';
      video.title = 'Fawn’s YouTube playlist';
      video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      video.referrerPolicy = 'strict-origin-when-cross-origin';
      video.allowFullscreen = true;
      frameHolder.append(video);
    }
    dock.hidden = false;
    byId('fawn-stop-music').focus({preventScroll:true});
  });
  byId('fawn-stop-music').addEventListener('click',() => {
    frameHolder.replaceChildren();
    dock.hidden = true;
    const app = byId('fawn-music-app');
    if (app.getClientRects().length) app.focus();
  });
})();
