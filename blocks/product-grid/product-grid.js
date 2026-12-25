import { createOptimizedPicture } from '../../scripts/aem.js';
import fetchPlaceholders from '../../scripts/placeholders.js';

const priceFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

async function fetchProducts(path) {
  const resp = await fetch(path);
  if (!resp.ok) throw new Error(`Could not load ${path}: ${resp.status}`);
  const json = await resp.json();
  return json.data;
}

function buildCard(product) {
  const li = document.createElement('li');
  li.dataset.category = product.category;

  if (product.image) {
    const picture = createOptimizedPicture(product.image, product.name, false, [{ width: '750' }]);
    const imageDiv = document.createElement('div');
    imageDiv.className = 'product-grid-image';
    imageDiv.append(picture);
    li.append(imageDiv);
  }

  const body = document.createElement('div');
  body.className = 'product-grid-body';

  const title = document.createElement('div');
  title.textContent = product.name;

  const desc = document.createElement('p');
  desc.textContent = product.description;

  const price = document.createElement('p');
  price.className = 'product-grid-price';
  price.textContent = priceFormat.format(Number(product.price));

  body.append(title, desc, price);
  li.append(body);
  return li;
}

function buildFilters(products, ul, allLabel) {
  const categories = [allLabel, ...new Set(products.map((p) => p.category))];
  const bar = document.createElement('div');
  bar.className = 'product-grid-filters';

  categories.forEach((category) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = category;
    button.addEventListener('click', () => {
      ul.querySelectorAll('li').forEach((li) => {
        li.hidden = category !== allLabel && li.dataset.category !== category;
      });
    });
    bar.append(button);
  });

  return bar;
}

export default async function decorate(block) {
  const placeholders = await fetchPlaceholders();
  const link = block.querySelector('a');
  const path = link ? new URL(link.href).pathname : block.textContent.trim();

  try {
    const products = await fetchProducts(path);
    // Exercise 4: empty state
    if (!products.length) {
      const message = document.createElement('p');
      message.className = 'product-grid-empty';
      message.textContent = placeholders.noProducts || 'No products found.';
      block.replaceChildren(message);
      return;
    }
    // Exercise 3: sort by price, cheapest first
    const sorted = [...products].sort((a, b) => Number(a.price) - Number(b.price));
    const ul = document.createElement('ul');
    sorted.forEach((product) => ul.append(buildCard(product)));

    // Exercise 2: filter buttons above the list
    block.replaceChildren(buildFilters(sorted, ul, placeholders.allCategories || 'All'), ul);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    block.replaceChildren();
  }
}
