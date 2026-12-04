import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let blockCount = 0;

/** A row with a single cell that holds a heading and no image is the block heading. */
function isHeadingRow(row) {
  return row.children.length === 1
    && !row.querySelector('picture')
    && row.querySelector('h1, h2, h3, h4, h5, h6');
}

function optimizeImage(picture) {
  const img = picture.querySelector('img');
  // only same-origin images can go through the media pipeline
  if (!img || new URL(img.src, window.location.href).origin !== window.location.origin) {
    if (img) img.loading = 'lazy';
    return picture;
  }
  const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '600' }]);
  moveInstrumentation(img, optimized.querySelector('img'));
  return optimized;
}

/**
 * Builds a case card from an authored row: [background image] [text]
 * The first link in the text makes the whole card clickable.
 * @param {Element} row The authored row
 */
function buildCard(row) {
  const li = document.createElement('li');
  li.className = 'carousel-cards-item';
  moveInstrumentation(row, li);

  let picture = null;
  let text = null;
  [...row.children].forEach((cell) => {
    if (cell.querySelector('picture') && !cell.textContent.trim()) picture = cell.querySelector('picture');
    else if (cell.textContent.trim()) text = cell;
  });

  const link = text?.querySelector('a[href]');
  const card = document.createElement(link ? 'a' : 'div');
  card.className = 'carousel-cards-card';
  if (link) {
    card.href = link.href;
    if (link.target) card.target = link.target;
  }

  const media = document.createElement('div');
  media.className = 'carousel-cards-image';
  if (picture) media.append(optimizeImage(picture));

  const body = document.createElement('div');
  body.className = 'carousel-cards-body';
  if (text) {
    // the rich text can wrap a heading in a <p>; unwrap so the outline stays valid
    text.querySelectorAll('p > :is(h1, h2, h3, h4, h5, h6)').forEach((h) => {
      const p = h.parentElement;
      if (p.textContent.trim() === h.textContent.trim()) p.replaceWith(h);
    });
    const heading = text.querySelector('h1, h2, h3, h4, h5, h6');
    let headingSeen = false;
    [...text.children].forEach((el) => {
      if (el === heading) {
        headingSeen = true;
        el.classList.add('carousel-cards-title');
      } else if (link && el.contains(link)) {
        const cta = document.createElement('span');
        cta.className = 'carousel-cards-cta';
        cta.textContent = link.textContent.trim();
        moveInstrumentation(el, cta);
        el.replaceWith(cta);
      } else if (heading && !headingSeen) {
        el.classList.add('carousel-cards-eyebrow');
      }
    });
    body.append(...text.children);
    // no nested links inside the card link
    if (link) body.querySelectorAll('a').forEach((a) => a.replaceWith(...a.childNodes));
  }

  card.append(media, body);
  li.append(card);
  return li;
}

function createButton(className, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.innerHTML = '<span aria-hidden="true"></span>';
  return button;
}

/**
 * loads and decorates the carousel cards block
 * @param {Element} block The block element
 */
export default function decorate(block) {
  blockCount += 1;
  const trackId = `carousel-cards-${blockCount}`;
  const rows = [...block.children];

  const intro = document.createElement('div');
  intro.className = 'carousel-cards-intro';

  const track = document.createElement('ul');
  track.className = 'carousel-cards-track';
  track.id = trackId;

  rows.forEach((row) => {
    if (isHeadingRow(row) && !track.children.length && !intro.children.length) {
      const heading = row.querySelector('h1, h2, h3, h4, h5, h6');
      heading.classList.add('carousel-cards-heading');
      moveInstrumentation(row, intro);
      intro.append(heading);
    } else if (row.textContent.trim() || row.querySelector('picture')) {
      track.append(buildCard(row));
    }
  });

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  const heading = intro.querySelector('.carousel-cards-heading');
  if (heading) {
    heading.id = heading.id || `${trackId}-heading`;
    block.setAttribute('aria-labelledby', heading.id);
  } else {
    block.setAttribute('aria-label', 'Cards');
  }

  const nav = document.createElement('div');
  nav.className = 'carousel-cards-nav';
  const prev = createButton('carousel-cards-prev', 'Previous cards');
  const next = createButton('carousel-cards-next', 'Next cards');
  [prev, next].forEach((b) => b.setAttribute('aria-controls', trackId));
  nav.append(prev, next);
  intro.append(nav);

  block.replaceChildren(intro, track);

  // scroll by one card (card width + gap)
  const step = () => {
    const card = track.querySelector('.carousel-cards-item');
    if (!card) return track.clientWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior }));

  // disable the buttons at either end, hide them when everything fits
  let frame;
  const update = () => {
    frame = null;
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= max - 1;
    nav.hidden = max <= 1;
  };
  const requestUpdate = () => { if (!frame) frame = requestAnimationFrame(update); };
  track.addEventListener('scroll', requestUpdate, { passive: true });
  new ResizeObserver(requestUpdate).observe(track);
  update();

  // Universal Editor: bring the selected card into view
  block.addEventListener('aue:ui-select', (e) => {
    if (!e.detail?.selected) return;
    const item = e.target.closest('.carousel-cards-item');
    if (item) item.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'smooth' });
  });
}
