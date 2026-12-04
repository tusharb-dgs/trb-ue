# Hero Carousel

## Purpose

A full-width hero that rotates through a set of featured slides at the top of a page.
Each slide shows a background image with a heading, an optional eyebrow and description,
and up to two calls to action. Slides crossfade smoothly by default; a horizontal
slide transition is available as an option.

Example page: `/merkle-trb-ue` (content taken from the https://www.merkle.com/ homepage hero).

## Content contract

The block is a container (`hero-carousel`) holding one or more **Hero Carousel Slide**
items (`hero-carousel-slide`). Each slide is one row with two cells.

### Slide fields (Universal Editor)

| Field | Name | Required | Notes |
| --- | --- | --- | --- |
| Image | `image` | Yes | Background image. Focal point should sit right of centre; text sits on the left. |
| Image Alt Text | `imageAlt` | Recommended | Leave empty only for purely decorative images. |
| Eyebrow | `content_eyebrow` | No | Short label above the heading, e.g. "Playbook". Shown in upper case. |
| Heading | `content_heading` | Yes | Slide title. |
| Heading Type | `content_headingType` | No | `h1`, `h2` (default) or `h3`. Use `h1` for the first slide only when the carousel is the page's main heading. |
| Description | `content_description` | No | Short plain-text paragraph shown under the heading. (Plain text rather than rich text, so the CTAs that follow stay in their own fields.) |
| Primary CTA Link / Text | `content_cta1`, `content_cta1Text` | No | Rendered as a solid white button. |
| Secondary CTA Link / Text | `content_cta2`, `content_cta2Text` | No | Rendered as an outlined button. |

The `content_*` fields are grouped into a single cell, so the delivered markup is:

```html
<div class="hero-carousel">
  <div>                                   <!-- one row per slide -->
    <div><picture><img src="…" alt="…"></picture></div>
    <div>
      <p>Eyebrow</p>                       <!-- optional, before the heading -->
      <h2>Heading</h2>
      <p>Description</p>                   <!-- optional -->
      <p><a href="…">Primary CTA</a></p>   <!-- optional -->
      <p><a href="…">Secondary CTA</a></p> <!-- optional -->
    </div>
  </div>
</div>
```

How the block reads the content cell:

- the first heading (`h1`–`h6`) is the slide heading;
- text before the heading is the eyebrow; text after it is the description;
- a paragraph that contains only a link is a CTA. The first is primary, the second
  secondary; any further links are ignored by the styling.

Empty cells and missing optional fields are handled gracefully. A carousel with a single
slide renders as a static hero with no controls.

### Behaviour

- Autoplay every 5 seconds, with a progress bar filling the active indicator.
- The only visible controls are the indicator lines (one per slide); clicking one shows that slide.
- Autoplay pauses while the pointer is over the carousel or focus is inside it.
- Left/right arrow keys (when focus is inside the carousel) and swipe on touch devices also change slides.
- Hidden slides are `aria-hidden` and their links are removed from the tab order.
- `prefers-reduced-motion`: no autoplay and no animated transitions.
- In Universal Editor, selecting a slide in the content tree shows that slide and stops autoplay.
- The first slide image loads eagerly with high priority (LCP); the others load lazily.

## Variants

Set on the block's **Options** field (multi-select, stored as block classes):

| Option | Class | Effect |
| --- | --- | --- |
| *(default)* | — | Crossfade between slides. |
| Slide transition | `slide` | Slides move horizontally instead of crossfading. |
| No autoplay | `no-autoplay` | Slides only change when the visitor uses the indicators, arrow keys or swipe. |

Both options can be combined.

## Styling

Custom properties on `.hero-carousel` you can override:

| Property | Default | Purpose |
| --- | --- | --- |
| `--hero-carousel-accent` | `#e4002b` | Active indicator colour |
| `--hero-carousel-duration` | `800ms` | Transition length |
| `--hero-carousel-delay` | `5000ms` | Progress bar length; keep in step with `AUTOPLAY_DELAY` in the JS |

## Screenshots

Desktop (1280px):

![Hero carousel on desktop](screenshots/desktop.jpg)

Mobile (390px):

![Hero carousel on mobile](screenshots/mobile.jpg)
