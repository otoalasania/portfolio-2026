export function pageZoom() {
  return parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
}

export function cssRect(el: Pick<Element, "getBoundingClientRect">) {
  const zoom = pageZoom();
  const { x, y, width, height } = el.getBoundingClientRect();
  return new DOMRect(x / zoom, y / zoom, width / zoom, height / zoom);
}
