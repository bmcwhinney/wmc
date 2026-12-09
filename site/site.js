const churchHeader = document.querySelector('.church-header');

if (churchHeader) {
  const navigation = churchHeader.querySelector('.church-navigation');
  const toggle = churchHeader.querySelector('.church-menu-toggle');
  const groups = [...navigation.querySelectorAll('details')];
  const compact = window.matchMedia('(max-width: 1080px)');

  function closeGroups(except) {
    for (const group of groups) {
      if (group !== except) group.open = false;
    }
  }

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    navigation.hidden = compact.matches && !open;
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
  compact.addEventListener('change', syncViewport);
  toggle.addEventListener('click', () => setMenu(navigation.hidden));

  navigation.addEventListener('click', event => {
    const summary = event.target.closest('summary');
    if (summary && !summary.parentElement.open) closeGroups(summary.parentElement);
  });

  document.addEventListener('click', event => {
    if (!churchHeader.contains(event.target)) setMenu(false);
  });

  churchHeader.addEventListener('focusout', event => {
    if (!churchHeader.contains(event.relatedTarget)) setMenu(false);
  });

  churchHeader.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const openGroup = groups.find(group => group.open);
    if (openGroup) {
      openGroup.open = false;
      openGroup.querySelector('summary').focus();
    } else if (compact.matches && !navigation.hidden) {
      setMenu(false);
      toggle.focus();
    }
  });
}

for (const carousel of document.querySelectorAll('.summary-carousel-pager')) {
  const track = carousel.closest('.summary-item-list-container').querySelector('.summary-item-list');
  const previous = carousel.querySelector('.previous');
  const next = carousel.querySelector('.next');
  if (!track || !previous || !next) continue;
  const cards = [...track.querySelectorAll('.summary-item')];
  let position = 0;
  function update() {
    const step = cards[1]?.offsetLeft - cards[0]?.offsetLeft || 0;
    const visible = Math.max(1, Math.round(track.clientWidth / (step || track.clientWidth)));
    const end = Math.max(0, cards.length - visible);
    position = Math.min(end, Math.max(0, position));
    track.style.transform = `translateX(-${position * step}px)`;
    previous.classList.toggle('sqs-disabled', position === 0);
    next.classList.toggle('sqs-disabled', position === end);
    previous.setAttribute('aria-disabled', String(position === 0));
    next.setAttribute('aria-disabled', String(position === end));
  }
  for (const [control, direction] of [[previous, -1], [next, 1]]) {
    control.addEventListener('click', event => {
      event.preventDefault();
      position += direction;
      update();
    });
    control.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') control.click();
    });
  }
  new ResizeObserver(update).observe(track);
  update();
}

const blogAuthor = new URLSearchParams(window.location.search).get('author');
if (blogAuthor) {
  for (const post of document.querySelectorAll('[data-blog-author]')) {
    post.hidden = post.dataset.blogAuthor !== blogAuthor;
  }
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
