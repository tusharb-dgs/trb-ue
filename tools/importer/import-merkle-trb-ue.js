/* global WebImporter */
/**
 * Imports the Merkle homepage hero carousel (https://www.merkle.com/)
 * into the page /merkle-trb-ue as a Hero Carousel block.
 *
 * Block table: one row per slide, two cells
 *   | image (with alt) | [eyebrow] heading [description] [cta1] [cta2] |
 */

function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

function desktopImage(item) {
  const source = item.querySelector('source[media*="min-width: 1280px"]');
  const img = item.querySelector('img');
  const src = source?.getAttribute('srcset')?.split(' ')[0] || img?.src;
  if (!src) return null;
  const url = new URL(src, 'https://www.merkle.com');
  url.search = '';
  return { src: url.href, alt: img?.getAttribute('alt') || '' };
}

function buildSlide(item, index, document) {
  const image = desktopImage(item);
  const imageCell = [];
  if (image) {
    const img = document.createElement('img');
    img.src = image.src;
    img.alt = image.alt;
    imageCell.push(img);
  }

  const content = [];
  const pretitle = text(item.querySelector('.cmp-teaser__pretitle'));
  const title = text(item.querySelector('.cmp-teaser__title'));
  const description = text(item.querySelector('.cmp-teaser__description'));

  if (pretitle) {
    const p = document.createElement('p');
    p.textContent = pretitle;
    content.push(p);
  }
  if (title) {
    const h = document.createElement(index === 0 ? 'h1' : 'h2');
    h.textContent = title;
    content.push(h);
  }
  if (description) {
    const p = document.createElement('p');
    p.textContent = description;
    content.push(p);
  }
  [...item.querySelectorAll('.cmp-teaser__action-link')].slice(0, 2).forEach((link) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = new URL(link.getAttribute('href'), 'https://www.merkle.com').href;
    a.textContent = text(link);
    p.append(a);
    content.push(p);
  });

  return [imageCell, content];
}

export default {
  transform: ({ document }) => {
    const main = document.createElement('main');
    const items = [...document.querySelectorAll('.cmp-carousel .cmp-carousel__item')];

    const cells = [['Hero Carousel']];
    items.forEach((item, i) => cells.push(buildSlide(item, i, document)));
    main.append(WebImporter.DOMUtils.createTable(cells, document));

    const meta = WebImporter.Blocks.getMetadata(document) || {};
    meta.Title = 'Merkle | Hero Carousel';
    // source placeholder images are relative to merkle.com and would not resolve here
    delete meta.Image;
    main.append(WebImporter.Blocks.getMetadataBlock(document, meta));

    return [{
      element: main,
      path: '/merkle-trb-ue',
      report: { slides: items.length },
    }];
  },
};
