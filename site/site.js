const header = document.querySelector('#header');
const menu = header.querySelector('.header-menu');
const menuButtons = [...header.querySelectorAll('[data-test="header-burger"]')];
const menuFolders = [...menu.querySelectorAll('[data-folder]')];
let menuOpener;

function showMenuFolder(name) {
  for (const folder of menuFolders) {
    const active = folder.dataset.folder === name;
    folder.classList.toggle('header-menu-nav-folder--active', active);
    folder.inert = !active;
  }
}

function setMenu(open, opener) {
  menuOpener = opener || menuOpener;
  menu.inert = !open;
  menu.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('header--menu-open', open);
  header.classList.toggle('header--menu-open', open);
  for (const button of menuButtons) {
    button.setAttribute('aria-expanded', String(open));
    button.querySelector('.js-header-burger-open-title').hidden = open;
    button.querySelector('.js-header-burger-close-title').hidden = !open;
    button.classList.toggle('burger--active', open);
  }
  showMenuFolder('root');
  if (open) menu.querySelector('[data-folder="root"] a')?.focus();
}

setMenu(false);
for (const button of menuButtons) {
  button.addEventListener('click', () => setMenu(menu.inert, button));
}
menu.addEventListener('click', event => {
  const link = event.target.closest('[data-folder-id], [data-action="back"]');
  if (!link) return;
  event.preventDefault();
  const name = link.dataset.folderId || 'root';
  showMenuFolder(name);
  menuFolders.find(folder => folder.dataset.folder === name)?.querySelector('a')?.focus();
});

const folderButtons = [...header.querySelectorAll('.header-nav-folder-title')];
function openFolder(active) {
  for (const button of folderButtons) {
    button.setAttribute('aria-expanded', String(button === active));
    button.closest('.header-nav-item')?.classList.toggle('header-nav-item--folder-open', button === active);
  }
}

for (const button of folderButtons) {
  button.addEventListener('click', () => {
    openFolder(button.getAttribute('aria-expanded') === 'true' ? null : button);
  });
}
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.header-nav-item--folder')) openFolder(null);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  openFolder(null);
  if (!menu.inert) {
    setMenu(false);
    menuOpener?.focus();
  }
});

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
