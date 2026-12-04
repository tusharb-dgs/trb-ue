# Feature Cards

## Purpose

A row of promotional cards that point to featured content (playbooks, articles, reports).
Each card shows an image, an optional eyebrow label, a title and a link text. **The whole card
is one link.** Each card has its own width setting, so one block can mix a wide featured card
with narrower cards.

Example page: `/merkle-trb-ue`, second section ("Our latest and greatest"), with content
taken from the https://www.merkle.com/ homepage.

## Authoring pattern

The block combines two Universal Editor content-modeling patterns:

| Pattern | How it is used here |
| --- | --- |
| **Collection**: repeating items of the same shape | The **Feature Cards** container block holds any number of **Feature Card** items (container definition + item model + filter). One row per card. |
| **Configuration**: settings that drive behavior | Each card has a **Card Width** select field (`layout`) that controls how the card is laid out, rather than holding visible content. |

## Content contract

### Card fields (Universal Editor)

| Field | Name | Required | Notes |
| --- | --- | --- | --- |
| Image | `image` | Recommended | Use an asset from AEM Assets. Portrait images (about 2:3) work best for both widths. |
| Image Alt Text | `imageAlt` | Recommended | Describe the image; do not repeat the title. |
| Eyebrow | `content_eyebrow` | No | Short label above the title, e.g. "Playbook". Shown in upper case. |
| Title | `content_title` | Yes | Card title. |
| Title Heading Type | `content_titleType` | No | `h2`, `h3` (default) or `h4`. Pick the level that fits the page outline: `h3` under a section `h2`. |
| Card Link | `content_link` | Yes | Destination of the whole card. Without a link the card renders but is not clickable. |
| Link Text | `content_linkText` | No | Defaults to "Learn more". Shown at the bottom of the card. |
| Card Width | `layout` | No | `25` (default) or `50`: the share of the row the card takes on desktop. |

Delivered markup (one row per card; the `content_*` fields are grouped into one cell):

```html
<div class="feature-cards">
  <div>
    <div><picture><img src="/content/dam/…/card.jpg" alt="…"></picture></div>
    <div>
      <p>Playbook</p>                          <!-- eyebrow (optional) -->
      <h3>The Five Patterns That Make …</h3>   <!-- title -->
      <p><a href="/…">Learn more</a></p>       <!-- card link + link text -->
    </div>
    <div>50</div>                              <!-- card width -->
  </div>
</div>
```

How the block reads a row:

- the cell that only holds `25` or `50` is the width setting (an unknown or missing value means 25);
- the image cell holds only a picture;
- in the content cell, text before the heading is the eyebrow, the link becomes the card link
  and its text the link text, and anything else after the heading is shown as body text.

Rendered: each row becomes `<li class="feature-cards-card feature-cards-width-50">` containing
one `<a class="feature-cards-inner">` around the text and the image, so there are no nested links.

## Layouts and variants

| Card Width | Desktop (≥ 900px) | Tablet (600–899px) | Phone (< 600px) |
| --- | --- | --- | --- |
| **25%** | 1 of 4 columns. The image fills the card, with the text on a dark gradient at the top. The link text appears on hover/focus. | Half the row | Full width |
| **50%** | 2 of 4 columns. Text on a black panel on the left (link text at the bottom), image on the right. | Full row | Full width, text above image |

Cards flow left to right and wrap onto new rows. For full rows, make the widths add up to 100%
(for example 50 + 25 + 25, or 25 × 4).

There are no block-level variants.

## Styling

Custom properties on `.feature-cards`:

| Property | Default | Purpose |
| --- | --- | --- |
| `--feature-cards-radius` | `24px` | Corner radius |
| `--feature-cards-gap` | `20px` | Space between cards |
| `--feature-cards-height` | `435px` | Card height from tablet up (phones use 400px) |
| `--feature-cards-bg` | `#000` | Card / text panel background |
| `--feature-cards-fg` | `#fff` | Card text color |

## Accessibility

- Each card is a single link; its accessible name is the eyebrow, title and link text.
- Visible focus outline on keyboard focus; on 25% cards the link text also appears on focus.
- Hover effects respect `prefers-reduced-motion`.

## Screenshots

Desktop (1440px), with 50% + 25% + 25% cards:

![Feature cards on desktop](screenshots/desktop.jpg)

Mobile (390px):

![Feature cards on mobile](screenshots/mobile.jpg)
