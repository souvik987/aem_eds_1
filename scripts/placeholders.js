let placeholdersPromise;

// "No products" -> "noProducts", "add-to-cart" -> "addToCart"
function toCamelCase(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)?/g, (match, char) => (char ? char.toUpperCase() : ''));
}

async function loadPlaceholders(path) {
  try {
    const resp = await fetch(path);
    if (!resp.ok) return {};
    const json = await resp.json();
    const placeholders = {};
    json.data.forEach(({ Key, Text }) => {
      if (Key) placeholders[toCamelCase(Key)] = Text;
    });
    return placeholders;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('could not load placeholders', e);
    return {};
  }
}

export default function fetchPlaceholders(path = '/placeholders.json') {
  if (!placeholdersPromise) placeholdersPromise = loadPlaceholders(path);
  return placeholdersPromise;
}
