export default function decorate(block) {
  const [textRow, authorRow] = [...block.children];
  const blockquote = document.createElement('blockquote');
  blockquote.append(...textRow.firstElementChild.childNodes);
  const cite = document.createElement('cite');
  cite.append(...authorRow.firstElementChild.childNodes);
  block.replaceChildren(blockquote, cite);
}
