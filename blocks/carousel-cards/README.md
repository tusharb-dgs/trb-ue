# Carousel Cards

## Purpose

A horizontally scrolling row of case cards with an optional heading, e.g. "Our work in action".
Each **case card** shows a background image with text on top (client, title, link text) and
is clickable as a whole. Previous / next buttons scroll one card at a time; visitors can also
swipe or scroll the row.

Example page: `/merkle-trb-ue`, third section ("Our work in action"), with content taken from
the https://www.merkle.com/ homepage. That section uses the **Dark** section style.

## Authoring pattern

**Collection**: the **Carousel Cards** container block holds any number of **Case Card**
items (container definition + item model + filter). One row per card.

## Content contract

### Carousel Cards (container) fields

| Field | Name | Required | Notes |
| --- | --- | --- | --- |
| Heading | `title` | No | Shown next to the cards on desktop, above them on phones. |
| Heading Type | `titleType` | No | `h2` (default) or `h3`. |

### Case Card fields

| Field | Name | Required | Notes |
| --- | --- | --- | --- |
| Background Image | `image` | Recommended | Use an asset from AEM Assets. Portrait images (about 2:3) work best; the card is 9:16 and the image is cropped to fill it. |
| Alt Text | `imageAlt` | Recommended | Describe the image; do not repeat the title. |
| Text | `text` | Yes | Rich text: a short paragraph for the client name, a heading for the title, and a paragraph with one link (e.g. "Read case"). |

How the block reads the **Text** field:

- text before the heading is the eyebrow (shown in upper case);
- the heading is the card title (use `h3` under the section's `h2`);
- the **first link** becomes the link of the whole card, and its text is shown at the bottom
  (any other links are turned into plain text, so there are no nested links);
- without a link the card is shown but is not clickable.

Delivered markup:

```html
<div class="carousel-cards">
  <div><div><h2>Our work in action</h2></div></div>   <!-- container heading (optional) -->
  <div>                                                <!-- one row per case card -->
    <div><picture><img src="/content/dam/…/case.jpg" alt="…"></picture></div>
    <div>
      <p>Clarins</p>
      <h3>A Decade of Commerce Innovation to Deliver Beautiful CX</h3>
      <p><a href="/…/clarins.html">Read case</a></p>
    </div>
  </div>
</div>
```

## Layout and behavior

| | Desktop (≥ 900px) | Tablet (600–899px) | Phone (< 600px) |
| --- | --- | --- | --- |
| Heading | Left column (25%) | Above the cards | Above the cards |
| Cards visible | **exactly 3**, 9:16 | exactly 2, 9:16 | 1, 3:4 |
| Buttons | Bottom of the left column | Below the cards | Below the cards |

Each card takes an exact share of the card area (its width minus the gaps, divided by the
number of visible cards), so no partial card shows at the edge; the rest are reached with the
buttons, by swiping or by scrolling.

- Previous / next scroll by one card with smooth scrolling (instant with reduced motion). Each
  button is disabled at its end, and both are hidden when all cards fit.
- Scroll snapping keeps a card aligned to the left edge; swipe and trackpad scrolling work.
- In Universal Editor, selecting a card scrolls it into view.
- The buttons follow the section colors: light buttons on a **Dark** section, dark buttons on
  a light one. Card text is always white on the image.

There are no block-level variants.

## Styling

Custom properties on `.carousel-cards`:

| Property | Default | Purpose |
| --- | --- | --- |
| `--carousel-cards-visible` | `3` (tablet `2`, phones `1`) | Number of cards fully visible at a time |
| `--carousel-cards-gap` | `16px` | Space between cards |
| `--carousel-cards-radius` | `16px` | Card corner radius |

## Accessibility

- The block is a labelled region (`aria-roledescription="carousel"`, labelled by the heading).
- Cards are a list; each card is one link whose name is the client, title and link text.
- The buttons have labels ("Previous cards" / "Next cards") and control the card list.

## Screenshots

Desktop (1440px), Dark section:

![Carousel cards on desktop](screenshots/desktop.jpg)

Mobile (390px):

![Carousel cards on mobile](screenshots/mobile.jpg)
