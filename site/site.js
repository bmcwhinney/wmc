const churchHeader = document.querySelector('.church-header');

if (churchHeader) {
  const navigation = churchHeader.querySelector('.church-navigation');
  const toggle = churchHeader.querySelector('.church-menu-toggle');
  const menuLabel = toggle.lastChild;
  const groups = [...navigation.querySelectorAll('details')];
  const compact = window.matchMedia('(max-width: 1080px)');
  const backdrop = document.createElement('div');
  backdrop.className = 'church-menu-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  churchHeader.prepend(backdrop);

  function closeGroups(except) {
    for (const group of groups) {
      if (group !== except) group.open = false;
    }
  }

  function setMenu(open) {
    const expanded = compact.matches && open;
    toggle.setAttribute('aria-expanded', String(expanded));
    menuLabel.nodeValue = expanded ? ' Close' : ' Menu';
    churchHeader.classList.toggle('church-menu-open', expanded);
    navigation.hidden = compact.matches && !expanded;
    if (!open) closeGroups();
  }

  function syncViewport() {
    const focusInNav = navigation.contains(document.activeElement);
    const focusOnToggle = document.activeElement === toggle;
    toggle.hidden = !compact.matches;
    setMenu(false);
    if (compact.matches && focusInNav) toggle.focus();
    if (!compact.matches && focusOnToggle) navigation.querySelector('a')?.focus();
  }

  syncViewport();
  if (compact.addEventListener) compact.addEventListener('change', syncViewport);
  else compact.addListener(syncViewport);
  toggle.addEventListener('click', () => setMenu(navigation.hidden));
  backdrop.addEventListener('click', () => {
    setMenu(false);
    toggle.focus();
  });

  navigation.addEventListener('click', event => {
    if (compact.matches && event.target.closest('a')) setMenu(false);
    const summary = event.target.closest('summary');
    if (summary && !summary.parentElement.open) closeGroups(summary.parentElement);
  });

  document.addEventListener('click', event => {
    if (!churchHeader.contains(event.target)) setMenu(false);
  });

  churchHeader.addEventListener('focusout', event => {
    if (event.relatedTarget && !churchHeader.contains(event.relatedTarget)) setMenu(false);
  });

  churchHeader.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (compact.matches && !navigation.hidden) {
      setMenu(false);
      toggle.focus();
      return;
    }
    const openGroup = groups.find(group => group.open);
    if (openGroup) {
      openGroup.open = false;
      openGroup.querySelector('summary').focus();
    }
  });
}

const prayerDialog = document.querySelector('#prayer-request-dialog');
if (typeof prayerDialog?.showModal === 'function') {
  const openPrayerForm = document.querySelector('#open-prayer-request');
  const closePrayerForm = prayerDialog.querySelector('.church-prayer-close');

  prayerDialog.removeAttribute('open');
  prayerDialog.classList.add('church-prayer-modal');
  openPrayerForm.hidden = false;
  closePrayerForm.hidden = false;

  openPrayerForm.addEventListener('click', () => prayerDialog.showModal());
  closePrayerForm.addEventListener('click', () => prayerDialog.close());
  prayerDialog.addEventListener('close', () => openPrayerForm.focus());
}

for (const highlight of document.querySelectorAll('.sqsrte-text-highlight[data-text-attribute-id]')) {
  const id = CSS.escape(highlight.dataset.textAttributeId);
  const shapes = [...document.querySelectorAll(`.TextShape-node[data-shape="underlineCurve"][data-text-attribute-id="${id}"]`)];
  if (!shapes.length) continue;
  const template = shapes[0].cloneNode(true);

  function syncUnderline() {
    const container = shapes[0].offsetParent;
    if (!container) return;
    const frame = container.getBoundingClientRect();
    const lines = [...highlight.getClientRects()].filter(rect => rect.width > 0);
    lines.forEach((rect, index) => {
      if (!shapes[index]) {
        shapes[index] = template.cloneNode(true);
        shapes[0].parentElement.append(shapes[index]);
      }
      const shape = shapes[index];
      shape.hidden = false;
      const width = rect.width;
      Object.assign(shape.style, {
        top: `${rect.bottom - frame.top - 6}px`,
        left: `${rect.left - frame.left}px`,
        width: `${width}px`,
        height: '13px',
      });
      const svg = shape.querySelector('svg');
      const curve = svg.querySelector('path');
      svg.setAttribute('viewBox', `0 0 ${width} 13`);
      curve.setAttribute('d', `M 0,10 C ${width * .35},6 ${width * .72},2 ${width},5`);
      curve.removeAttribute('stroke-dasharray');
      curve.removeAttribute('stroke-dashoffset');
    });
    shapes.slice(lines.length).forEach(shape => { shape.hidden = true; });
  }

  new ResizeObserver(syncUnderline).observe(highlight.closest('.sqs-html-content') || highlight.parentElement);
  document.fonts.ready.then(syncUnderline);
}

for (const poster of document.querySelectorAll('.church-video-poster[data-video-id]')) {
  function playVideo(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const player = document.createElement('iframe');
    player.className = 'church-video';
    player.title = poster.dataset.videoTitle;
    player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(poster.dataset.videoId)}?autoplay=1`;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    poster.before(player);
    poster.className = 'church-video-source';
    poster.textContent = 'Watch on YouTube';
    poster.removeEventListener('click', playVideo);
    player.focus();
  }

  poster.addEventListener('click', playVideo);
}

const vimeoFilm = document.querySelector('[data-vimeo-replay]');

if (vimeoFilm) {
  const playerScript = document.createElement('script');
  playerScript.src = 'https://player.vimeo.com/api/player.js';
  playerScript.addEventListener('load', () => {
    const player = new window.Vimeo.Player(vimeoFilm);
    player.on('ended', () => player.unload());
  }, { once: true });
  document.head.append(playerScript);
}

const animatedSections = document.querySelectorAll(
  '.church-home-intro .church-split > *, .church-home-worship .church-split > *, ' +
  '#christmas-film > *, main .church-section-heading, .church-card, .church-newsletter, ' +
  '.church-body > .church-photo, .church-room, .church-accordion > details, .church-footer nav'
);

if (animatedSections.length && 'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('church-in-view');
      sectionObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -24px 0px' });

  for (const section of animatedSections) {
    if (section.getBoundingClientRect().top >= window.innerHeight) sectionObserver.observe(section);
  }
}
