// Support for showing the tracker inside an iframe on ldpolicy.org.
//
// Embed mode is turned on with ?embed=1 in the iframe URL. It drops the dark title band
// (the host page has its own title) and lets the host page's background show through.
//
// Whenever the tracker is inside an iframe, it posts its content height to the parent page so
// the host can size the iframe and avoid a second scrollbar. The message carries only a number;
// the host page must check event.origin before using it (see embed/wordpress-snippet.html).

export const HEIGHT_MESSAGE_TYPE = "ldpi-bim-tracker:height";

export const isEmbedMode = new URLSearchParams(window.location.search).get("embed") === "1";

// Lets index.css make the page background transparent in embed mode.
if (isEmbedMode) document.documentElement.classList.add("embed");

const isInIframe = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true; // cross-origin access to window.top throws, which also means we're framed
  }
})();

export function startHeightReporting(element: HTMLElement): () => void {
  if (!isInIframe) return () => {};

  let last = 0;
  let frame = 0;
  const send = () => {
    frame = 0;
    const height = Math.ceil(element.getBoundingClientRect().height);
    if (height === last) return;
    last = height;
    window.parent.postMessage({ type: HEIGHT_MESSAGE_TYPE, height }, "*");
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(send);
  };

  const observer = new ResizeObserver(schedule);
  observer.observe(element);
  window.addEventListener("load", schedule);
  document.fonts?.ready.then(schedule);
  schedule();

  return () => {
    observer.disconnect();
    window.removeEventListener("load", schedule);
    if (frame) cancelAnimationFrame(frame);
  };
}
