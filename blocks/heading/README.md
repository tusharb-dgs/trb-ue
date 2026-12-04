# Heading

## Purpose

A heading with an **Alignment** setting (Left / Center / Right). Use it wherever a heading
needs to be aligned on its own; for ordinary headings keep using the built-in **Title**
component.

### Why not extend the Title component?

Title is a built-in *default content* component (`core/franklin/components/title/v1/title`)
with a fixed model: its delivery only outputs the heading text and level (`<h1>`–`<h6>`), as
documented in [Content modeling for AEM authoring](https://www.aem.live/developer/component-model-definitions).
An extra Alignment field on it would be saved in AEM but never reach the published page, so
alignment is offered through this small block instead.

## Authoring pattern

**Standalone**: a simple block with one model (`heading`).

## Content contract

| Field | Name | Default | Notes |
| --- | --- | --- | --- |
| Title | `title` | — | Heading text. |
| Title Type | `titleType` | `h2` | `h1`–`h6`; pick the level that fits the page outline. |
| Alignment | `classes` | `left` | `left`, `center` or `right`, stored as a block class. |

`title` and `titleType` collapse into one heading element. Delivered markup:

```html
<div class="heading center">
  <div><div><h2>Our latest thinking</h2></div></div>
</div>
```

The block unwraps itself to just the heading (`<h2 class="heading-title">`), so it keeps the
site's global heading styles (font, size per level, spacing) and its place in the page outline.
Without a heading type the text is rendered as an `h2`; without an alignment class it is left
aligned.

## Notes

- Alignment is the block's own setting: a **Left** heading stays left even in a section with the
  **Centered** style (that style only centers the section's default content).
- The alignment values are single words, so they survive HTML-to-AEM content conversion
  unchanged.
