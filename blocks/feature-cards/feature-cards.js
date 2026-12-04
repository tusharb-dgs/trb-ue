import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const WIDTHS = ['25', '50'];
const DEFAULT_WIDTH = '25';

/** Returns '25' or '50' when the cell holds the card width setting. */
function readWidth(cell) {
  if (cell.querySelector('picture, h1, h2, h3, h4, h5, h6, a')) return null;
  const value = cell.textContent.trim().replace('%', '');
  return WIDTHS.includes(value) ? value : null;
}

/**
 * Builds one card from an authored row.
 * Cells: [image] [eyebrow, title, link] [width]
 * @param {Element} row The authored row
 */
function buildCard(row) {
  const li = document.createElement('li');
  li.className = 'feature-cards-card';
  moveInstrumentation(row, li);

  let width = DEFAULT_WIDTH;
  let picture = null;
  let content = null;

  [...row.children].forEach((cell) => {
    const value = readWidth(cell);
    if (value) {
      width = value;
    } else if (cell.querySelector('picture') && !cell.textContent.trim()) {
      picture = cell.querySelector('picture');
    } else if (cell.textContent.trim()) {
      content = cell;
    }
  });
  li.classList.add(`feature-cards-width-${width}`);

  // the card link: the authored link becomes the wrapper for the whole card
  const authoredLink = content?.querySelector('a[href]');
  const card = document.createElement(authoredLink ? 'a' : 'div');
  card.className = 'feature-cards-inner';
  if (authoredLink) {
    card.href = authoredLink.href;
    if (authoredLink.target) card.target = authoredLink.target;
  }

  const body = document.createElement('div');
  body.className = 'feature-cards-body';
  if (content) {
    const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
    let headingSeen = false;
    [...content.children].forEach((el) => {
      if (el === heading) {
        headingSeen = true;
        el.classList.add('feature-cards-title');
        body.append(el);
      } else if (authoredLink && el.contains(authoredLink)) {
        const cta = document.createElement('span');
        cta.className = 'feature-cards-cta';
        cta.textContent = authoredLink.textContent.trim();
        moveInstrumentation(authoredLink, cta);
        if (cta.textContent) body.append(cta);
      } else if (!headingSeen && heading) {
        el.classList.add('feature-cards-eyebrow');
        body.append(el);
      } else {
        el.classList.add('feature-cards-text');
        body.append(el);
      }
    });
  }

  const media = document.createElement('div');
  media.className = 'feature-cards-image';
  if (picture) {
    const img = picture.querySelector('img');
    // only same-origin images can go through the media pipeline
    if (new URL(img.src, window.location.href).origin === window.location.origin) {
      const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
      moveInstrumentation(img, optimized.querySelector('img'));
      media.append(optimized);
    } else {
      img.loading = 'lazy';
      media.append(picture);
    }
  } else {
    li.classList.add('feature-cards-no-image');
  }

  card.append(body, media);
  li.append(card);
  return li;
}

/**
 * loads and decorates the feature cards block
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'feature-cards-list';
  [...block.children].forEach((row) => ul.append(buildCard(row)));
  block.replaceChildren(ul);
}
