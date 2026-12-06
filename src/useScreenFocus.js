import { useEffect, useState } from "react";
import { useLocation, useNavigationType } from "react-router";
import { lastClickBy } from "./pointer";

// For each screen: name the browser tab after it and, when the screen opens
// from another one (not on the first screen after the page loads):
// - On touch screens and phones, start it at the top. Back and Forward are
//   left to the browser, which restores the scroll position.
// - Unless the user got here with a mouse click, focus its heading
//   (tabIndex -1), so keyboard users go on from the top of the new screen
//   and screen readers say where they are. If the nav covers the heading,
//   scroll it into view below the nav (see the scroll margin in a11y.css).
//   After a mouse click, focus and scrolling stay as they were before.
export default function useScreenFocus(headingRef, title) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const [backOrForward] = useState(navigationType === "POP");
  // React Router renders a new URL in a transition, so a screen can show for
  // a moment at the old URL just before it is replaced (picking a profile on
  // the first list when the URL is /profile, for example). Such a screen
  // leaves the title and focus to the next one.
  const [replaced] = useState(pathname !== window.location.pathname);

  useEffect(() => {
    if (!replaced) document.title = `${title} - Netflix Model`;
  }, [title, replaced]);

  useEffect(() => {
    const by = lastClickBy();
    if (!by || replaced) return;
    if (
      !backOrForward &&
      window.matchMedia("(hover: none), (max-width: 600px)").matches
    ) {
      window.scrollTo(0, 0);
    }

    const heading = headingRef.current;
    if (by === "mouse" || !heading) return;
    heading.focus({ preventScroll: true });
    // Home's heading is visually hidden, so there is nothing to show.
    if (heading.classList.contains("visually-hidden")) return;
    const reveal = () => heading.scrollIntoView({ block: "nearest" });
    if (!backOrForward) {
      reveal();
      return;
    }
    // Wait until the browser has restored the scroll position.
    const frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
  }, [headingRef, backOrForward, replaced]);
}
