# Columns

## Purpose

Places content side by side in columns (text, images, buttons, titles). On phones the columns
stack, with image-only columns shown first.

## Content contract

Universal Editor columns component (`core/franklin/components/columns/v1/columns`).

| Field | Name | Notes |
| --- | --- | --- |
| Columns | `columns` | Number of columns per row. |
| Rows | `rows` | Number of rows. |
| Layout | `classes` | Column widths on desktop, see below. Default **Equal**. |

## Layout

The **Layout** select is stored as a block class and only changes widths from 900px up
(below that, columns always stack full width):

| Layout | Class | Applies to | Widths |
| --- | --- | --- | --- |
| Equal (default) | `layout-equal` (or none) | any | equal |
| 75 / 25 | `layout-75-25` | 2 columns | 3fr 1fr |
| 25 / 75 | `layout-25-75` | 2 columns | 1fr 3fr |
| 40 / 30 / 30 | `layout-40-30-30` | 3 columns | 4fr 3fr 3fr |
| 50 / 25 / 25 | `layout-50-25-25` | 3 columns | 2fr 1fr 1fr |
| 25 / 25 / 50 | `layout-25-25-50` | 3 columns | 1fr 1fr 2fr |
| 25 / 50 / 25 | `layout-25-50-25` | 3 columns | 1fr 2fr 1fr |

- The percentages are shares of the row after the 24px gaps (`fr` units), so they always add up.
- A layout that does not match the column count (e.g. 75 / 25 on a 3-column block) is ignored
  and the columns stay equal. The block adds `columns-<n>-cols` to know the count.
- **Images never distort:** they are `width: 100%; height: auto` (so width/height attributes
  cannot stretch them) with `object-fit: cover` as a safeguard. They scale with the column and
  keep their aspect ratio in every layout.

### Note for imported content

When pages are converted from HTML to AEM content (e.g. for packages), the converter writes
the class as `layout 75 25` (spaces instead of dashes). Edge Delivery still renders the class
`layout-75-25`, but the Layout select in Universal Editor would show no selection, so restore
the dashes in the generated content. Content authored in Universal Editor is not affected.
