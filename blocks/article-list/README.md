# Article List

## Purpose

Lists the child pages of a parent page (e.g. all articles under `/articles`) as cards, read
from the site's **query index**. Authors only configure the block; the content comes from
the article pages themselves (title, description, image, category, date, author).

Example: the `/articles` page lists the five sample articles under `/articles/…`.

## Authoring pattern

**Configuration**: key/value settings that drive behavior; the content comes from elsewhere.
The block is a key/value block (`"key-value": true` in the definition), so its model fields
are delivered as a 2-column table and read with `readBlockConfig()`.

## Content contract

### Block settings

| Field | Key | Default | Notes |
| --- | --- | --- | --- |
| Parent Path | `parent` | — (required) | Page whose **direct** children are listed, e.g. `/articles`. |
| Sort | `sort` | `newest` | `newest` / `oldest` (by publication date, falling back to last modified) or `title` (A–Z). |
| Page Size | `pagesize` | `6` | Cards shown at first and added per **Show more** click. |
| Show Filters | `filters` | `true` | Category filter buttons above the list (shown when there are at least 2 categories). |

Delivered markup:

```html
<div class="article-list">
  <div><div>parent</div><div><a href="/articles">/articles</a></div></div>
  <div><div>sort</div><div>newest</div></div>
  <div><div>pagesize</div><div>3</div></div>
  <div><div>filters</div><div>true</div></div>
</div>
```

### Article pages (page properties)

Each listed page provides its card data through its page properties, which Edge Delivery
renders as `<meta>` tags and the query index picks up (see `helix-query.yaml`):

| Page property | Meta tag | Index column | Shown as |
| --- | --- | --- | --- |
| Title | `og:title` | `title` | Card title |
| Description | `description` | `description` | Card text (3 lines max) |
| Image | `og:image` | `image` | Card image |
| Category | `category` | `category` | Label + filter |
| Publication Date | `publication-date` | `publicationDate` | Date + sort order |
| Author | `author` | `author` | "By …" |

Image, Author, Category and Publication Date were added to the page properties model
(`models/_page.json`); they are optional for all other pages.

## Query index

`helix-query.yaml` → index `pages`, target `/query-index.json`, includes all pages and the
columns above. Edge Delivery builds it from **published** pages, so new articles appear in the
list after they are published. Pages with `noindex` in `robots` are skipped.

## Behavior

- Cards: image, category and date, title, description and author. The whole card is one link.
- Card titles are `h3` when the section already has an `h2`, otherwise `h2`.
- **Show more** appends the next page of cards and moves focus to the first new card; a status
  line ("Showing 3 of 5 articles") is announced to screen readers.
- Filters are toggle buttons (`aria-pressed`); choosing one restarts the list for that category.
- With no parent path, or nothing found, the block shows a short message instead of the list.
- Layout: 3 columns from 900px, 2 from 600px, 1 on phones.

### Local preview

In this workspace's local preview, pages live under `/content/…`, so on `localhost` the block
reads `/content/query-index.json` (a local mirror of the index) and prefixes card links with
`/content`. On aem.page / aem.live it reads `/query-index.json` and links to the page paths as-is.

## Screenshots

Desktop (1440px), the `/articles` page:

![Article list on desktop](screenshots/desktop.jpg)

Mobile (390px):

![Article list on mobile](screenshots/mobile.jpg)
