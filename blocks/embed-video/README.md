# Embed Video

## Purpose

Shows a video as a thumbnail image with a play button. Nothing is loaded from the video until
the visitor clicks play; then the thumbnail is replaced by the video, which starts playing
with its controls.

Example page: `/merkle-trb-ue`, fourth section ("Partnering with ambitious brands for 30+
years"), with Merkle's homepage sizzle reel. That section uses the **Dark** and **Centered**
section styles.

## Authoring pattern

**Standalone**: one unique thing, no repetition. A simple block with one model
(`embed-video`), no child items.

## Content contract

| Field | Name | Required | Notes |
| --- | --- | --- | --- |
| Thumbnail Image | `poster` | Recommended | Image from AEM Assets, 16:9. Also used as the video's poster frame. |
| Thumbnail Alt Text | `posterAlt` | Recommended | Describe the thumbnail. |
| Video | `video` | Yes | An MP4 from AEM Assets, or a YouTube (`youtube.com/watch?v=…`, `youtu.be/…`) or Vimeo (`vimeo.com/…`) URL. |
| Video Title | `title` | Recommended | Not shown; used as the label of the play button ("Play video: …") and of the video for screen readers. |

Delivered markup (one row per field):

```html
<div class="embed-video">
  <div><div><picture><img src="/content/dam/…/cover.jpg" alt="…"></picture></div></div>
  <div><div><a href="/content/dam/…/video.mp4">/content/dam/…/video.mp4</a></div></div>
  <div><div>Merkle sizzle reel</div></div>
</div>
```

How the block reads it: the picture is the thumbnail, the first link is the video, and the
text of the remaining row is the title. Without a video link only the thumbnail is shown (no
play button); without a thumbnail the play button sits on a black 16:9 frame.

## Behavior

- **MP4:** plays in a native `<video>` with controls, inline on phones, using the thumbnail as
  its poster.
- **YouTube / Vimeo:** an iframe player (`youtube-nocookie.com`, Vimeo with Do Not Track) that
  autoplays after the click.
- Focus moves to the player after the click, so keyboard users can control it right away.
- The thumbnail is dimmed, and its bottom edge fades into the section background, so it blends
  into Dark and light sections alike.

There are no variants.

## Styling

Custom properties on `.embed-video`:

| Property | Default | Purpose |
| --- | --- | --- |
| `--embed-video-max-width` | `960px` | Maximum width of the video |
| `--embed-video-play-size` | `76px` (phones `64px`) | Play button diameter |

## Hosting the video

The MP4 is a DAM asset (`/content/dam/tushar-eds-site/merkle-trb-ue/merkle-sizzle-reel.mp4`,
720p, about 29 MB). Edge Delivery does not serve video from AEM Assets itself; on the live site
the video has to be reachable publicly, for example published from AEM Assets or delivered via
Dynamic Media. Check playback on the preview site after publishing the asset.

## Screenshots

Desktop (1440px), Dark + Centered section:

![Embed video on desktop](screenshots/desktop.jpg)

Mobile (390px):

![Embed video on mobile](screenshots/mobile.jpg)
