/* global WebImporter */
/**
 * Imports content from the Merkle homepage (https://www.merkle.com/) into the
 * page /merkle-trb-ue:
 *   section 1: hero carousel  -> Hero Carousel block
 *   section 2: "Our latest and greatest" -> heading, text and Feature Cards block
 *   section 3: "Built for the experience economy" -> heading, text and Teaser block
 *              (Dark + Centered section styles)
 *   section 4: "Partnering with ambitious brands" -> heading, text, buttons and Embed Video
 *              (Dark + Centered section styles)
 *   section 5: "Our work in action" -> Carousel Cards block (Dark section style)
 *
 * Hero Carousel table: one row per slide, two cells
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
  // feature cards (native size from assets.merkle.com)
  'the five patterns that make enterprise ai work_1080': 'five-patterns-enterprise-ai.jpg',
  'ai-discoverable': 'ai-discoverability-human-first.jpg',
  'lbr2026-web-1920': 'loyalty-barometer-report.jpg',
  // case cards ("Our work in action", Image-Card-L crops from assets.merkle.com)
  'clarins-cs-featured-img-1080': 'case-clarins.jpg',
  'satair-cs-square-1080': 'case-satair.jpg',
  'burgerking-hero-banner-1080': 'case-burger-king.jpg',
  'merkle-cs-ulta-beauty-as-1920x1080': 'case-ulta-beauty.jpg',
  'novo-nordisk-cs-masonry-imgteasercard-gallery-square-1080': 'case-novo-nordisk.jpg',
  'under-armour-cs-square-1080': 'case-under-armour.jpg',
  hursqvarna_cs_image_1920x1080_2: 'case-husqvarna.jpg',
  'lumen-cs-featured-image': 'case-lumen.jpg',
  // teaser items ("Built for the experience economy", 1080x1080 on black)
  'merkle-gtm-shape_gba-lotus_black_1080': 'teaser-growth-business-agility.jpg',
  'merkle-gtm_shape_frt-chrys_black_1080': 'teaser-future-ready-technology.jpg',
  'merkle-gmt-shape_cfe-cherry-b_black_1080': 'teaser-customer-first-experiences.jpg',
  'merkle-gtm-shape_ble-camellia_black_1080': 'teaser-brand-loyalty-engagement.jpg',
};

// purely decorative images: empty alt so screen readers skip them
const DECORATIVE = new Set([
  'merkle-gtm-shape_gba-lotus_black_1080',
  'merkle-gtm_shape_frt-chrys_black_1080',
  'merkle-gmt-shape_cfe-cherry-b_black_1080',
  'merkle-gtm-shape_ble-camellia_black_1080',
]);

// alt text for source images published without one
const MISSING_ALT = {
  'party city 1920': 'woman smiling under a colorful balloon arch outside a shop',
  hursqvarna_cs_image_1920x1080_2: 'woman checking her phone in a sunlit garden beside a robotic lawn mower',
};

// source alt text that only repeats the card title
const ALT_OVERRIDE = {
  'ai-discoverable': 'smiling woman in a blue sweater looking at her phone and holding a coffee cup',
  'satair-cs-square-1080': 'hand holding a smartphone showing the Satair app',
  'novo-nordisk-cs-masonry-imgteasercard-gallery-square-1080': 'pipette dispensing pink liquid into a tray of lab sample tubes',
};

function damImage(img) {
  if (!img?.getAttribute('src')) return null;
  // Scene7 asset name, e.g. .../is/image/merkle/Party%20City%201920?op_sharpen=1
  const name = decodeURIComponent(new URL(img.getAttribute('src'), 'https://www.merkle.com').pathname
    .split('/').pop().split(':')[0]).toLowerCase();
  const file = DAM_ASSETS[name];
  const el = img.ownerDocument.createElement('img');
  el.src = file ? `${DAM_FOLDER}/${file}` : img.src;
  el.alt = DECORATIVE.has(name) ? ''
    : ALT_OVERRIDE[name] || img.getAttribute('alt') || MISSING_ALT[name] || '';
  return el;
}

/**
 * Teaser block ("Built for the experience economy"): one row per teaser item
 *   | image (decorative) | title (h3) | text |
 * Preceded by the section heading and intro; the section is Dark + Centered.
 */
function buildTeasers(document) {
  const intro = [...document.querySelectorAll('.cmp-teaser__title')]
    .find((h) => text(h) === 'Built for the experience economy')?.closest('.teaser');
  if (!intro) return [];
  const els = [];
  const h2 = document.createElement('h2');
  h2.textContent = text(intro.querySelector('.cmp-teaser__title'));
  els.push(h2);
  const introText = text(intro.querySelector('.cmp-teaser__description'));
  if (introText) {
    const p = document.createElement('p');
    p.textContent = introText;
    els.push(p);
  }

  const cells = [['Teaser']];
  let el = intro.nextElementSibling;
  while (el?.matches('.container') && el.querySelector('.cmp-image') && el.querySelector('.cmp-text')) {
    // the image may still be lazy (data-cmp-src) when the page is captured
    let img = el.querySelector('.cmp-image img');
    if (!img?.getAttribute('src')) {
      img = document.createElement('img');
      img.src = el.querySelector('[data-cmp-src]')?.getAttribute('data-cmp-src') || '';
    }
    const title = text(el.querySelector('.cmp-text h1, .cmp-text h2, .cmp-text h3, .cmp-text h4, .cmp-text h5, .cmp-text h6'));
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const body = [...el.querySelectorAll('.cmp-text p')].filter((p) => text(p)).map((p) => {
      const np = document.createElement('p');
      np.textContent = text(p);
      return np;
    });
    const image = damImage(img);
    cells.push([image ? [image] : '', title ? h3 : '', body]);
    el = el.nextElementSibling;
  }
  els.push(WebImporter.DOMUtils.createTable(cells, document));
  els.push(WebImporter.DOMUtils.createTable([['Section Metadata'], ['style', 'theme-dark, centered']], document));
  return els;
}

/**
 * Feature Cards block: one row per card, three cells
 *   | image (with alt) | [eyebrow] title link | width (50 or 25) |
 * The first (featured) card is 50% wide, the rest 25%.
 */
function buildFeatureCards(document) {
  const list = document.querySelector('.mer-featured-tgl');
  if (!list) return [];
  const els = [];

  // section intro: the teaser right before the card list
  const intro = list.previousElementSibling?.matches('.teaser') ? list.previousElementSibling : null;
  const introTitle = text(intro?.querySelector('.cmp-teaser__title'));
  const introText = text(intro?.querySelector('.cmp-teaser__description'));
  if (introTitle) {
    const h2 = document.createElement('h2');
    h2.textContent = introTitle;
    els.push(h2);
  }
  if (introText) {
    const p = document.createElement('p');
    p.textContent = introText;
    els.push(p);
  }

  const cells = [['Feature Cards']];
  [...list.querySelectorAll('.mer-featured-card')].forEach((card, i) => {
    const link = card.querySelector('a[href]');
    const content = [];
    const eyebrow = text(card.querySelector('.cmp-teaser__pretitle'));
    const title = text(card.querySelector('.cmp-teaser__title'));
    if (eyebrow) {
      const p = document.createElement('p');
      p.textContent = eyebrow;
      content.push(p);
    }
    if (title) {
      const h3 = document.createElement('h3');
      h3.textContent = title;
      content.push(h3);
    }
    if (link) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = new URL(link.getAttribute('href'), 'https://www.merkle.com').href;
      a.textContent = text(card.querySelector('.mer-link-text')) || 'Learn more';
      p.append(a);
      content.push(p);
    }
    const img = damImage(card.querySelector('img'));
    cells.push([img ? [img] : '', content, i === 0 ? '50' : '25']);
  });
  els.push(WebImporter.DOMUtils.createTable(cells, document));
  return els;
}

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

// the homepage sizzle reel and its cover, stored in AEM Assets
const VIDEO = {
  poster: `${DAM_FOLDER}/merkle-sizzle-reel-cover.jpg`,
  posterAlt: 'UEFA EURO 2024 hospitality website on a laptop, surrounded by booking option cards',
  video: `${DAM_FOLDER}/merkle-sizzle-reel.mp4`,
  title: 'Merkle sizzle reel',
};

/**
 * "Partnering with ambitious brands" section: heading, intro, two buttons and an
 * Embed Video block. The section is Dark + Centered.
 * Embed Video rows: | thumbnail image | video link | title |
 */
function buildVideoSection(document) {
  const videoEl = document.querySelector('.cmp-video');
  if (!videoEl) return [];
  const els = [];
  const intro = [...document.querySelectorAll('.cmp-teaser__title')]
    .find((h) => text(h).startsWith('Partnering with ambitious brands'))?.closest('.teaser');
  if (intro) {
    const h2 = document.createElement('h2');
    h2.textContent = text(intro.querySelector('.cmp-teaser__title'));
    els.push(h2);
    const desc = text(intro.querySelector('.cmp-teaser__description'));
    if (desc) {
      const p = document.createElement('p');
      p.textContent = desc;
      els.push(p);
    }
    // primary CTA in <strong>, secondary in <em>: the site's button convention
    [...intro.querySelectorAll('.cmp-teaser__action-link')].slice(0, 2).forEach((link, i) => {
      const p = document.createElement('p');
      const wrap = document.createElement(i === 0 ? 'strong' : 'em');
      const a = document.createElement('a');
      a.href = new URL(link.getAttribute('href'), 'https://www.merkle.com').href;
      a.textContent = text(link);
      wrap.append(a);
      p.append(wrap);
      els.push(p);
    });
  }

  const img = document.createElement('img');
  img.src = VIDEO.poster;
  img.alt = VIDEO.posterAlt;
  const a = document.createElement('a');
  a.href = VIDEO.video;
  a.textContent = VIDEO.video;
  els.push(WebImporter.DOMUtils.createTable([['Embed Video'], [img], [a], [VIDEO.title]], document));
  els.push(WebImporter.DOMUtils.createTable([['Section Metadata'], ['style', 'theme-dark, centered']], document));
  return els;
}

/**
 * Carousel Cards block ("Our work in action"):
 *   first row:  | heading |
 *   card rows:  | background image (with alt) | text: client, title, link |
 * The section gets the Dark style (theme-dark).
 */
function buildCaseCards(document) {
  const list = document.querySelector('.listcards .mer-carousel-items');
  if (!list) return [];
  const cells = [['Carousel Cards']];
  const headline = text(list.closest('.listcards')?.querySelector('.mer-lc-headline'));
  if (headline) {
    const h2 = document.createElement('h2');
    h2.textContent = headline;
    cells.push([h2]);
  }
  [...list.querySelectorAll('.mer-featured-card')].forEach((card) => {
    const link = card.querySelector('a[href]');
    const content = [];
    const client = text(card.querySelector('.cmp-teaser__pretitle'));
    const title = text(card.querySelector('.cmp-teaser__title'));
    if (client) {
      const p = document.createElement('p');
      p.textContent = client;
      content.push(p);
    }
    if (title) {
      const h3 = document.createElement('h3');
      h3.textContent = title;
      content.push(h3);
    }
    if (link) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = new URL(link.getAttribute('href'), 'https://www.merkle.com').href;
      a.textContent = text(card.querySelector('.mer-link-text')) || 'Read case';
      p.append(a);
      content.push(p);
    }
    const img = damImage(card.querySelector('img'));
    cells.push([img ? [img] : '', content]);
  });
  return [
    WebImporter.DOMUtils.createTable(cells, document),
    WebImporter.DOMUtils.createTable([['Section Metadata'], ['style', 'theme-dark']], document),
  ];
}

export default {
  transform: ({ document }) => {
    const main = document.createElement('main');
    const items = [...document.querySelectorAll('.cmp-carousel .cmp-carousel__item')];

    const cells = [['Hero Carousel']];
    items.forEach((item, i) => cells.push(buildSlide(item, i, document)));
    main.append(WebImporter.DOMUtils.createTable(cells, document));

    // second section: "Our latest and greatest" feature cards
    const featureCards = buildFeatureCards(document);
    if (featureCards.length) main.append(document.createElement('hr'), ...featureCards);

    // third section: "Built for the experience economy" teasers (dark, centered)
    const teasers = buildTeasers(document);
    if (teasers.length) main.append(document.createElement('hr'), ...teasers);

    // fourth section: "Partnering with ambitious brands" + sizzle reel video (dark, centered)
    const videoSection = buildVideoSection(document);
    if (videoSection.length) main.append(document.createElement('hr'), ...videoSection);

    // fifth section: "Our work in action" case cards on a dark section
    const caseCards = buildCaseCards(document);
    if (caseCards.length) main.append(document.createElement('hr'), ...caseCards);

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
