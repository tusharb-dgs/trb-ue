const ALIGNMENTS = ['left', 'center', 'right'];

/**
 * loads and decorates the heading block
 * Delivered markup: one cell holding the heading (title + titleType collapse to <hN>).
 * Alignment comes from the block classes: left (default), center or right.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  let heading = block.querySelector('h1, h2, h3, h4, h5, h6');

  // no heading type set: the title arrives as plain text, render it as an h2
  if (!heading) {
    const text = block.textContent.trim();
    if (!text) {
      block.replaceChildren();
      return;
    }
    heading = document.createElement('h2');
    heading.textContent = text;
  }

  if (!ALIGNMENTS.some((a) => block.classList.contains(a))) block.classList.add('left');
  heading.classList.add('heading-title');
  block.replaceChildren(heading);
}
