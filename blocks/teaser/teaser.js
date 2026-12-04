import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizeImage(picture) {
  const img = picture.querySelector('img');
  // only same-origin images can go through the media pipeline
  if (!img || new URL(img.src, window.location.href).origin !== window.location.origin) {
    if (img) img.loading = 'lazy';
    return picture;
  }
  const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '500' }]);
  moveInstrumentation(img, optimized.querySelector('img'));
  return optimized;
}

/**
 * Builds a teaser item from an authored row: [image] [title] [text]
 * @param {Element} row The authored row
 */
function buildItem(row) {
  const li = document.createElement('li');
  li.className = 'teaser-item';
  moveInstrumentation(row, li);

  const media = document.createElement('div');
  media.className = 'teaser-item-image';
  const body = document.createElement('div');
  body.className = 'teaser-item-body';

  [...row.children].forEach((cell) => {
    const picture = cell.querySelector('picture');
    if (picture && !cell.textContent.trim()) {
      media.append(optimizeImage(picture));
      return;
    }
    if (!cell.textContent.trim()) return;
    const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading && cell.textContent.trim() === heading.textContent.trim()) {
      heading.classList.add('teaser-item-title');
      moveInstrumentation(cell, heading);
      body.append(heading);
    } else {
      cell.className = 'teaser-item-text';
      body.append(cell);
    }
  });

  if (media.children.length) li.append(media);
  else li.classList.add('teaser-item-no-image');
  li.append(body);
  return li;
}

/**
 * loads and decorates the teaser block
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'teaser-list';
  [...block.children].forEach((row) => ul.append(buildItem(row)));
  block.replaceChildren(ul);
}
