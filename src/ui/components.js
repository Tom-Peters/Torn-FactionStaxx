// Shared UI primitives. No API, storage or permission ownership.
function createFactionStaxxUI(doc) {
  function element(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function action(label, onClick, variant = 'secondary') {
    const node = element('button', 'fs-ds-action', label);
    node.type = 'button';
    node.dataset.variant = variant;
    node.addEventListener('click', onClick);
    return node;
  }
  function copy(label, description) {
    const node = element('span', 'fs-ds-copy');
    node.append(element('strong', '', label));
    if (description) node.append(element('small', '', description));
    return node;
  }
  function switchRow(label, description, checked, onChange) {
    const row = element('label', 'fs-ds-row');
    const input = element('input', 'fs-ds-switch');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    input.setAttribute('aria-label', label);
    input.checked = Boolean(checked);
    input.addEventListener('change', () => onChange(input.checked));
    row.append(copy(label, description), input);
    return { row, input };
  }
  function navigationRow(label, description, onClick) {
    const node = action('', onClick, 'navigation');
    const arrow = element('span', 'fs-ds-chevron', '›');
    arrow.setAttribute('aria-hidden', 'true');
    node.append(copy(label, description), arrow);
    return node;
  }
  function disclosure(label, content) {
    const node = element('details', 'fs-ds-disclosure');
    node.append(element('summary', '', label), content);
    return node;
  }
  function field(label, input) {
    const node = element('label', 'fs-ds-field');
    input.classList.add('fs-ds-input');
    node.append(element('span', '', label), input);
    return node;
  }
  return Object.freeze({ action, switchRow, navigationRow, disclosure, field });
}
