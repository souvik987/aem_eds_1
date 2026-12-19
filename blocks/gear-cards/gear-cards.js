import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  // 1. Create the list that will replace the block's content
  const ul = document.createElement('ul');

  // 2. Each row of the table becomes one <li> (one card)
  [...block.children].forEach((row) => {
    const li = document.createElement('li');

    // 3. Move every column (<div>) out of the row into the <li>
    while (row.firstElementChild) {
      li.append(row.firstElementChild);
    }

    // 4. Label each column so CSS can style it
    [...li.children].forEach((column) => {
      if (column.querySelector('picture')) {
        column.className = 'gear-cards-image';
      } else {
        column.className = 'gear-cards-body';
      }
    });

    ul.append(li);
  });

  // 5. Replace each image with an optimized version
  ul.querySelectorAll('picture > img').forEach((img) => {
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    img.closest('picture').replaceWith(optimized);
  });

  // 6. Put the finished list in the block
  block.replaceChildren(ul);
}
