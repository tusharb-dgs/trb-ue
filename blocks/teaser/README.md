# Teaser

## Purpose

A row of short teasers, each with an image, a title and a few lines of text, used to
introduce a set of offerings or themes (e.g. Merkle's "Built for the experience economy":
Growth & Business Agility, Future-Ready Technology, Customer-First Experiences, Brand
Loyalty & Engagement).

Example page: `/merkle-trb-ue`, third section, with content taken from the
https://www.merkle.com/ homepage. That section uses the **Dark** and **Centered** section
styles: Dark for the black background, Centered for the section heading and intro.

## Authoring pattern

**Collection**: repeating items of the same shape. The parent **Teaser** block is a
container (definition + filter) that holds any number of **Teaser Item** children
(`teaser-item` model). One row per item.

## Content contract

### Teaser Item fields

| Field | Name | Required | Notes |
| --- | --- | --- | --- |
| Image | `image` | Recommended | Use an asset from AEM Assets. Square images work best; shown at 200px. |
| Image Alt Text | `imageAlt` | No | Leave empty when the image is purely decorative (as with the Merkle shapes); describe it otherwise. |
| Title | `title` | Yes | Teaser title. |
| Title Heading Type | `titleType` | No | `h2`, `h3` (default) or `h4`. Use `h3` under the section's `h2`. |
| Text | `text` | No | Rich text: one or more short paragraphs; links are allowed. |

The parent **Teaser** block has no fields of its own.

Delivered markup (one row per teaser item, one cell per field group):

```html
<div class="teaser">
  <div>
    <div><picture><img src="/content/dam/…/teaser.jpg" alt=""></picture></div>
    <div><h3>Growth &amp; Business Agility</h3></div>
    <div><p>Manage the tensions between now and next, …</p></div>
  </div>
</div>
```

How the block reads a row: the cell that only holds a picture is the image, the cell that
only holds a heading is the title, and any other non-empty cell is the text. Missing fields
are skipped.

Rendered: a list (`ul.teaser-list > li.teaser-item`) where each item has
`.teaser-item-image` and `.teaser-item-body` (`.teaser-item-title`, `.teaser-item-text`).

## Layout

| Desktop (≥ 900px) | Tablet (600–899px) | Phone (< 600px) |
| --- | --- | --- |
| 4 columns | 2 columns | 1 column |

- The image is centered above the text; the title and text stay left-aligned (also in a
  Centered section, which only centers the section's own heading and intro).
- Text colors come from the section, so teasers work on Dark and light sections alike.
- More than four items wrap onto a new row.

There are no block-level variants.

## Styling

Custom properties on `.teaser`:

| Property | Default | Purpose |
| --- | --- | --- |
| `--teaser-image-size` | `200px` | Width/height of the image |
| `--teaser-gap` | `40px` | Space between items on phones |

## Screenshots

Desktop (1440px), Dark + Centered section:

![Teaser on desktop](screenshots/desktop.jpg)

Mobile (390px):

![Teaser on mobile](screenshots/mobile.jpg)
