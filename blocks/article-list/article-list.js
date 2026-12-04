import { createOptimizedPicture, readBlockConfig } from '../../scripts/aem.js';

const DEFAULT_PAGE_SIZE = 6;

/**
 * In this workspace's local preview, pages live under /content/... and the
 * matching query index is /content/query-index.json. Everywhere else (aem.page,
 * aem.live, custom domains) the site root is "/".
 */
function sitePrefix() {
  const { hostname, pathname } = window.location;
  return hostname === 'localhost' && pathname.startsWith('/content/') ? '/content' : '';
}

/** Reads every row of the query index (it is served in pages of up to 1000). */
async function fetchIndex(prefix) {
  const rows = [];
  let offset = 0;
  let total = Infinity;
  while (offset < total) {
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(`${prefix}/query-index.json?offset=${offset}&limit=1000`);
    if (!resp.ok) throw new Error(`query index: ${resp.status}`);
    // eslint-disable-next-line no-await-in-loop
    const json = await resp.json();
    rows.push(...json.data);
    total = json.total ?? rows.length;
    offset += json.data.length;
    if (!json.data.length) break;
  }
  return rows;
}

/** Normalises the "Parent Path" setting to a path without trailing slash. */
function parentPath(value) {
  if (!value) return '';
  const raw = Array.isArray(value) ? value[0] : value;
  let path = raw;
  try {
    path = new URL(raw, window.location.href).pathname;
  } catch { /* plain path */ }
  // the parent link may point at the local preview (/content/...) or have an extension
  const prefix = sitePrefix();
  if (prefix && path.startsWith(`${prefix}/`)) path = path.slice(prefix.length);
  return path.replace(/\.html$/, '').replace(/\/+$/, '');
}

function articleDate(article) {
  const value = article.publicationDate || '';
  const date = value ? new Date(value) : null;
  if (date && !Number.isNaN(date.getTime())) return date;
  // fall back to the last modification (seconds since epoch)
  const modified = Number(article.lastModified);
  return modified ? new Date(modified * 1000) : null;
}

const SORTERS = {
  newest: (a, b) => (articleDate(b)?.getTime() || 0) - (articleDate(a)?.getTime() || 0),
  oldest: (a, b) => (articleDate(a)?.getTime() || 0) - (articleDate(b)?.getTime() || 0),
  title: (a, b) => (a.title || '').localeCompare(b.title || ''),
};

function formatDate(date) {
  return date ? date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  }) : '';
}

function buildCard(article, prefix, headingLevel) {
  const li = document.createElement('li');
  li.className = 'article-list-item';
  const link = document.createElement('a');
  link.className = 'article-list-card';
  link.href = `${prefix}${article.path}`;

  if (article.image && !article.image.startsWith('/default-meta-image')) {
    const media = document.createElement('div');
    media.className = 'article-list-image';
    media.append(createOptimizedPicture(`${prefix}${article.image}`, '', false, [{ width: '600' }]));
    link.append(media);
  }

  const body = document.createElement('div');
  body.className = 'article-list-body';
  const date = articleDate(article);
  if (article.category || date) {
    const meta = document.createElement('p');
    meta.className = 'article-list-meta';
    if (article.category) {
      const cat = document.createElement('span');
      cat.className = 'article-list-category';
      cat.textContent = article.category;
      meta.append(cat);
    }
    if (date) {
      const time = document.createElement('time');
      time.dateTime = date.toISOString().slice(0, 10);
      time.textContent = formatDate(date);
      meta.append(time);
    }
    body.append(meta);
  }
  const title = document.createElement(headingLevel);
  title.className = 'article-list-title';
  title.textContent = article.title || article.path.split('/').pop();
  body.append(title);
  if (article.description) {
    const desc = document.createElement('p');
    desc.className = 'article-list-description';
    desc.textContent = article.description;
    body.append(desc);
  }
  if (article.author) {
    const author = document.createElement('p');
    author.className = 'article-list-author';
    author.textContent = `By ${article.author}`;
    body.append(author);
  }
  link.append(body);
  li.append(link);
  return li;
}

/**
 * loads and decorates the article list block
 * Config (key/value rows): parent, sort, pagesize, filters
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const config = readBlockConfig(block);
  const parent = parentPath(config.parent);
  const sort = SORTERS[config.sort] ? config.sort : 'newest';
  const pageSize = Math.max(1, parseInt(config.pagesize, 10) || DEFAULT_PAGE_SIZE);
  const showFilters = String(config.filters ?? 'true').toLowerCase() !== 'false';
  const prefix = sitePrefix();

  // card titles sit one level below the section heading (h2 by default)
  const sectionHeading = block.closest('.section')?.querySelector('h2');
  const headingLevel = sectionHeading ? 'h3' : 'h2';

  block.replaceChildren();
  const status = document.createElement('p');
  status.className = 'article-list-status';
  status.setAttribute('role', 'status');

  if (!parent) {
    status.textContent = 'Set a Parent Path to list its articles.';
    block.append(status);
    return;
  }

  let articles = [];
  try {
    const depth = parent.split('/').length;
    articles = (await fetchIndex(prefix))
      .filter((row) => row.path?.startsWith(`${parent}/`)
        && row.path.split('/').length === depth + 1
        && !/noindex/i.test(row.robots || ''))
      .sort(SORTERS[sort]);
  } catch {
    articles = [];
  }

  if (!articles.length) {
    status.textContent = `No articles found under ${parent}. Articles appear here once they are published.`;
    block.append(status);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'article-list-items';
  const pager = document.createElement('div');
  pager.className = 'article-list-pager';
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'button secondary article-list-more';
  more.textContent = 'Show more';

  let category = '';
  let shown = 0;

  const matching = () => (category
    ? articles.filter((a) => (a.category || '') === category) : articles);

  const render = (reset) => {
    const items = matching();
    if (reset) {
      list.replaceChildren();
      shown = 0;
    }
    const next = items.slice(shown, shown + pageSize);
    next.forEach((article) => list.append(buildCard(article, prefix, headingLevel)));
    const firstNew = list.children[shown];
    shown += next.length;
    more.hidden = shown >= items.length;
    status.textContent = `Showing ${shown} of ${items.length} articles${category ? ` in ${category}` : ''}`;
    return firstNew;
  };

  if (showFilters) {
    const categories = [...new Set(articles.map((a) => a.category).filter(Boolean))].sort();
    if (categories.length > 1) {
      const filters = document.createElement('div');
      filters.className = 'article-list-filters';
      filters.setAttribute('role', 'group');
      filters.setAttribute('aria-label', 'Filter articles by category');
      ['', ...categories].forEach((value) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'article-list-filter';
        button.textContent = value || 'All';
        button.setAttribute('aria-pressed', String(value === category));
        button.addEventListener('click', () => {
          category = value;
          filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
          render(true);
        });
        filters.append(button);
      });
      block.append(filters);
    }
  }

  more.addEventListener('click', () => {
    const firstNew = render(false);
    // move focus to the first newly shown article for keyboard users
    firstNew?.querySelector('a')?.focus();
  });

  pager.append(more);
  block.append(list, pager, status);
  render(true);
}
