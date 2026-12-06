// Whether a click came from a mouse or a pen. Enter and Space on a button fire
// clicks with detail 0, and taps report pointerType "touch". In Chrome a
// screen reader's click looks like a mouse click, but as no input device fired
// it, its sourceCapabilities is null. Where the browser doesn't say, a click
// counts as the mouse's if the main pointer can hover.
export function isMouseClick(e) {
  if (!e || e.detail === 0) return false;
  const event = e.nativeEvent || e;
  if (event.sourceCapabilities === null) return false;
  const type = event.pointerType;
  if (type) return type === "mouse" || type === "pen";
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

// How the last click on the page was made: null until the first one, then
// "mouse" (a mouse or a pen) or "other" (a key, a tap or a screen reader).
let lastClick = null;
window.addEventListener(
  "click",
  (e) => {
    lastClick = isMouseClick(e) ? "mouse" : "other";
  },
  { capture: true }
);

export function lastClickBy() {
  return lastClick;
}

// For buttons that used to be plain images: a mouse click doesn't focus them,
// and, like a click on the page itself, it takes focus away from whatever had
// it, so Space scrolls the page afterwards, as before. A button that already
// has focus keeps it: a screen reader's click focuses the button before the
// mousedown.
export function blurOnMouseDown(e) {
  if (e.currentTarget === document.activeElement) return;
  e.preventDefault();
  document.activeElement?.blur();
}
