export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '', lang = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  if (lang) node.lang = lang;
  return node;
}

export function button(className: string, text: string, onClick: (self: HTMLButtonElement) => void) {
  const node = el('button', className, text);
  node.type = 'button';
  node.addEventListener('click', () => onClick(node));
  return node;
}
