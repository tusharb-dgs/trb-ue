import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Works out how to play a video URL.
 * @param {string} href The authored video link
 * @returns {{type: string, src: string}}
 */
function videoSource(href) {
  const url = new URL(href, window.location.href);
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be' || host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    const id = host === 'youtu.be' ? url.pathname.slice(1)
      : url.searchParams.get('v') || url.pathname.split('/').pop();
    return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1` };
  }
  if (host.endsWith('vimeo.com')) {
    const id = url.pathname.split('/').filter(Boolean).pop();
    return { type: 'iframe', src: `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1&dnt=1` };
  }
  return { type: 'video', src: url.href };
}

function optimizePoster(picture) {
  const img = picture.querySelector('img');
  if (!img) return picture;
  img.loading = 'lazy';
  // only same-origin images can go through the media pipeline
  if (new URL(img.src, window.location.href).origin !== window.location.origin) return picture;
  const optimized = createOptimizedPicture(img.src, img.alt, false, [
    { media: '(min-width: 600px)', width: '1200' },
    { width: '750' },
  ]);
  moveInstrumentation(img, optimized.querySelector('img'));
  return optimized;
}

/**
 * Replaces the thumbnail with the video and starts playback.
 */
function play(block, frame, { href, title, posterSrc }) {
  const source = videoSource(href);
  let media;
  if (source.type === 'iframe') {
    media = document.createElement('iframe');
    media.src = source.src;
    media.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    media.title = title || 'Video';
  } else {
    media = document.createElement('video');
    media.controls = true;
    media.playsInline = true;
    media.preload = 'auto';
    if (posterSrc) media.poster = posterSrc;
    if (title) media.setAttribute('aria-label', title);
    const src = document.createElement('source');
    src.src = source.src;
    src.type = 'video/mp4';
    media.append(src);
  }
  media.className = 'embed-video-media';
  frame.replaceChildren(media);
  block.classList.add('is-playing');

  if (media.tagName === 'VIDEO') {
    media.play().catch(() => { /* autoplay blocked: the controls are there */ });
  }
  media.focus();
}

/**
 * loads and decorates the embed video block
 * Rows: [thumbnail image] [video link] [title]
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  const link = block.querySelector('a[href]');
  const href = link?.getAttribute('href');

  // the title is the text of a row that is neither the image nor the link
  const titleRow = [...block.children].find((row) => !row.querySelector('picture, a')
    && row.textContent.trim());
  const title = titleRow?.textContent.trim() || '';

  const frame = document.createElement('div');
  frame.className = 'embed-video-frame';

  let posterSrc = '';
  if (picture) {
    const poster = optimizePoster(picture);
    poster.classList.add('embed-video-poster');
    posterSrc = poster.querySelector('img')?.currentSrc || poster.querySelector('img')?.src || '';
    frame.append(poster);
  }

  if (!href) {
    // nothing to play: show the thumbnail only
    block.replaceChildren(frame);
    return;
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'embed-video-play';
  button.setAttribute('aria-label', title ? `Play video: ${title}` : 'Play video');
  button.innerHTML = '<span aria-hidden="true"></span>';
  frame.append(button);

  button.addEventListener('click', () => {
    // use the largest poster rendition as the video poster
    const img = frame.querySelector('.embed-video-poster img');
    play(block, frame, { href, title, posterSrc: img?.currentSrc || posterSrc });
  });

  block.replaceChildren(frame);
}
