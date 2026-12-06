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
// Whether the browser went Back or Forward since the last click.
let poppedSinceClick = false;
window.addEventListener(
  "click",
  (e) => {
    lastClick = isMouseClick(e) ? "mouse" : "other";
    poppedSinceClick = false;
  },
  { capture: true }
);
window.addEventListener("popstate", () => {
  poppedSinceClick = true;
});

export function lastClickBy() {
  return lastClick;
}

// Whether the screen opening now came from Back or Forward, not a click.
// (React Router's navigation type can't tell: when the store rather than the
// URL changes the screen, as when a profile is picked on the first list, it
// still names the last navigation, such as the page load.)
export function cameBackOrForward() {
  return poppedSinceClick;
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
