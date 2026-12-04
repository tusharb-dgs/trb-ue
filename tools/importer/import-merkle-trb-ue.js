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

// Slide images live in AEM Assets. The originals (1920x1080, downloaded from
// assets.merkle.com) are shipped in the merkle-trb-ue content package.
const DAM_FOLDER = '/content/dam/tushar-eds-site/merkle-trb-ue';
const DAM_ASSETS = {
  'adaptive-experiences-powered-by-agentic-ai1': 'adaptive-experiences-agentic-ai.jpg',
  'party city 1920': 'party-city-shopify.jpg',
  'hero-image-1920': 'data-analytics-gap.jpg',
};

// alt text for source images published without one
const MISSING_ALT = {
  'party city 1920': 'woman smiling under a colorful balloon arch outside a shop',
};

function desktopImage(item) {
  const img = item.querySelector('img');
  if (!img?.src) return null;
  // Scene7 asset name, e.g. .../is/image/merkle/Party%20City%201920?op_sharpen=1
  const name = decodeURIComponent(new URL(img.src, 'https://www.merkle.com').pathname
    .split('/').pop().split(':')[0]).toLowerCase();
  const file = DAM_ASSETS[name];
  const src = file ? `${DAM_FOLDER}/${file}` : img.src;
  return { src, alt: img.getAttribute('alt') || MISSING_ALT[name] || '' };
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
