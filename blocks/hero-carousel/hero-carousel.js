import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const AUTOPLAY_DELAY = 6000;

/**
 * Splits the authored content cell of a slide into its parts.
 * Expected order: [eyebrow] heading [description] [cta1] [cta2]
 * @param {Element} cell The content cell
 */
function decorateContent(cell) {
  cell.className = 'hero-carousel-content';
  const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
  const ctas = [];
  let headingSeen = false;

  [...cell.children].forEach((el) => {
    const link = el.querySelector('a[href]');
    const onlyLink = link && el.textContent.trim() === link.textContent.trim();
    if (el === heading) {
      headingSeen = true;
    } else if (onlyLink) {
      ctas.push({ el, link });
    } else if (heading && !headingSeen) {
      el.classList.add('hero-carousel-eyebrow');
    } else {
      el.classList.add('hero-carousel-description');
    }
  });

  if (heading) heading.classList.add('hero-carousel-heading');

  if (ctas.length) {
    const actions = document.createElement('div');
    actions.className = 'hero-carousel-actions';
    ctas.forEach(({ el, link }, i) => {
      link.className = `button ${i === 0 ? 'primary' : 'secondary'}`;
      el.className = 'button-wrapper';
      actions.append(el);
    });
    cell.append(actions);
  }
}

/**
 * Turns one authored row into a slide.
 * @param {Element} row The authored row
 * @param {number} index Slide index
 * @param {string} blockId Unique id of the block
 */
function buildSlide(row, index, blockId) {
  const slide = document.createElement('li');
  slide.className = 'hero-carousel-slide';
  slide.id = `${blockId}-slide-${index}`;
  slide.dataset.index = index;
  slide.setAttribute('role', 'group');
  slide.setAttribute('aria-roledescription', 'slide');
  moveInstrumentation(row, slide);

  [...row.children].forEach((cell) => {
    const picture = cell.querySelector('picture');
    if (picture && cell.textContent.trim() === '') {
      cell.className = 'hero-carousel-image';
      const img = picture.querySelector('img');
      // only same-origin images can go through the media pipeline
      const sameOrigin = img && new URL(img.src, window.location.href).origin
        === window.location.origin;
      if (img && !sameOrigin) {
        img.loading = index === 0 ? 'eager' : 'lazy';
        if (index === 0) img.fetchPriority = 'high';
      } else if (img) {
        const optimized = createOptimizedPicture(
          img.src,
          img.alt,
          index === 0,
          [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }],
        );
        moveInstrumentation(img, optimized.querySelector('img'));
        picture.replaceWith(optimized);
      }
    } else if (cell.textContent.trim() || cell.children.length) {
      decorateContent(cell);
    } else {
      cell.remove();
      return;
    }
    slide.append(cell);
  });

  const heading = slide.querySelector('.hero-carousel-heading');
  if (heading) {
    heading.id = heading.id || `${blockId}-heading-${index}`;
    slide.setAttribute('aria-labelledby', heading.id);
  }
  return slide;
}

function createButton(className, label, html) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.innerHTML = html;
  return button;
}

let blockCount = 0;

/**
 * loads and decorates the hero carousel
 * @param {Element} block The block element
 */
export default function decorate(block) {
  blockCount += 1;
  const blockId = `hero-carousel-${blockCount}`;
  const rows = [...block.children];

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.setAttribute('aria-label', 'Featured content');

  const track = document.createElement('ul');
  track.className = 'hero-carousel-slides';
  track.setAttribute('aria-live', 'off');
  const slides = rows.map((row, i) => buildSlide(row, i, blockId));
  track.append(...slides);
  block.replaceChildren(track);

  if (slides.length < 2) {
    slides[0]?.classList.add('active');
    block.classList.add('single');
    return;
  }

  // controls
  const controls = document.createElement('div');
  controls.className = 'hero-carousel-controls';

  const indicators = document.createElement('div');
  indicators.className = 'hero-carousel-indicators';
  indicators.setAttribute('role', 'group');
  indicators.setAttribute('aria-label', 'Choose slide');

  const prev = createButton('hero-carousel-prev', 'Previous slide', '<span aria-hidden="true"></span>');
  const next = createButton('hero-carousel-next', 'Next slide', '<span aria-hidden="true"></span>');
  const toggle = createButton('hero-carousel-toggle', 'Pause slideshow', '<span aria-hidden="true"></span>');

  const dots = slides.map((slide, i) => {
    const dot = createButton('hero-carousel-indicator', `Show slide ${i + 1} of ${slides.length}`, '');
    dot.setAttribute('aria-controls', slide.id);
    dot.addEventListener('click', () => {
      // eslint-disable-next-line no-use-before-define
      goTo(i, true);
    });
    indicators.append(dot);
    return dot;
  });

  controls.append(indicators, prev, toggle, next);
  block.append(controls);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const autoplayAllowed = !block.classList.contains('no-autoplay') && !reducedMotion;
  let current = 0;
  let timer;
  let playing = autoplayAllowed;
  let hovering = false;

  function setSlideVisibility() {
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', !active);
      slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
      slide.querySelectorAll('a, button').forEach((el) => {
        if (active) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', '-1');
      });
      dots[i].classList.toggle('active', active);
      if (active) dots[i].setAttribute('aria-current', 'true');
      else dots[i].removeAttribute('aria-current');
    });
    block.style.setProperty('--hero-carousel-index', current);
  }

  function restartProgress() {
    // restart the indicator progress animation
    block.classList.remove('progress');
    // eslint-disable-next-line no-void
    void block.offsetWidth;
    if (playing && !hovering) block.classList.add('progress');
  }

  function schedule() {
    clearTimeout(timer);
    if (playing && !hovering) {
      // eslint-disable-next-line no-use-before-define
      timer = setTimeout(() => goTo(current + 1), AUTOPLAY_DELAY);
    }
    restartProgress();
  }

  function goTo(index, userInitiated = false) {
    current = (index + slides.length) % slides.length;
    setSlideVisibility();
    // announce slide changes only when the user drives the carousel
    track.setAttribute('aria-live', userInitiated || !playing ? 'polite' : 'off');
    schedule();
  }

  function setPlaying(value) {
    playing = value;
    block.classList.toggle('paused', !playing);
    toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    schedule();
  }

  prev.addEventListener('click', () => goTo(current - 1, true));
  next.addEventListener('click', () => goTo(current + 1, true));
  toggle.addEventListener('click', () => setPlaying(!playing));

  // pause while the user is interacting with the carousel
  const pauseFor = (state) => { hovering = state; schedule(); };
  block.addEventListener('mouseenter', () => pauseFor(true));
  block.addEventListener('mouseleave', () => pauseFor(false));
  block.addEventListener('focusin', () => pauseFor(true));
  block.addEventListener('focusout', (e) => {
    if (!block.contains(e.relatedTarget)) pauseFor(false);
  });

  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goTo(current - 1, true);
    if (e.key === 'ArrowRight') goTo(current + 1, true);
  });

  // swipe support
  let startX = null;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const delta = e.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 50) goTo(current + (delta < 0 ? 1 : -1), true);
    startX = null;
  });

  // Universal Editor: show the slide the author selects and stop autoplay
  block.addEventListener('aue:ui-select', (e) => {
    if (!e.detail?.selected) return;
    const slide = e.target.closest('.hero-carousel-slide');
    if (slide) {
      setPlaying(false);
      goTo(Number(slide.dataset.index));
    }
  });

  if (!autoplayAllowed) {
    toggle.hidden = true;
    block.classList.add('paused');
  }
  setSlideVisibility();
  schedule();
}
