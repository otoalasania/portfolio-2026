import { cssRect } from "../../lib/pageZoom";

export type TextPaint = { background: string; color: string };

function effectiveBackground(el: HTMLElement) {
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
  }
  return "#ffffff";
}

export function readPaint(text: HTMLElement): TextPaint {
  return { background: effectiveBackground(text), color: getComputedStyle(text).color };
}

export function paintText(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  text: HTMLElement,
  scale: number,
  paint: TextPaint
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const origin = cssRect(stage);
  canvas.width = Math.max(1, Math.round(stage.offsetWidth * scale));
  canvas.height = Math.max(1, Math.round(stage.offsetHeight * scale));
  ctx.scale(canvas.width / stage.offsetWidth, canvas.height / stage.offsetHeight);
  ctx.fillStyle = paint.background;
  ctx.fillRect(0, 0, stage.offsetWidth, stage.offsetHeight);

  const { fontWeight, fontSize, fontFamily } = getComputedStyle(text);
  ctx.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = paint.color;

  const range = document.createRange();
  const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const value = node.textContent ?? "";
    for (let i = 0; i < value.length; i++) {
      const char = value[i]!;
      if (char.trim() === "") continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = cssRect(range);
      const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = ctx.measureText(char);
      const baseline = box.top - origin.top + (box.height - ascent - descent) / 2 + ascent;
      ctx.fillText(char, box.left - origin.left, baseline);
    }
  }
}
