// The messages that replace the whole screen, under the head of the disappointed robot (as an empty search),
// without the name: the window too small, the phone, the browser
// too old, the files that can't load, JavaScript turned off, an address that doesn't exist, a level
// still locked opened by its address (decided on 2026-11-28). Behind the
// last two, what they are about, written large and very pale: JS, 404. They follow the theme saved: the two written in the page itself read
// it with a small script, and stay in Day Desk when JavaScript doesn't run.


// `kind` is the message, `size` the window in pixels; the window too small says its own size, then
// `fix`, what the learner can do about it: only what can work. A window that can still grow on its
// screen is told to grow; one that already fills it, as on a laptop of 1366 × 768, where the bars of
// the browser and of the system leave about 1366 × 650 to the page, is told the zoom and the full
// screen (decided at step 13d).
const MESSAGE_FIX = "Enlarge the window, or zoom out with Ctrl and −.";
const MESSAGE_FIX_FILLED = "Zoom out with Ctrl and −, or press F11 for the full screen.";
// `least` is the smallest window of the screen: the manual shows in a smaller one than the others.
function appMessage(kind, [width, height], fix = MESSAGE_FIX, least = [1280, 720]) {
  const address = '<p class="message-address">stepwise.sylent.tools</p>';
  const texts = {
    small: ["Stepwise needs a larger window", `<p>At least ${least[0]} × ${least[1]} pixels. This one is <b class="message-size">${width} × ${height}</b>.</p><p>${fix}</p>`],
    phone: ["Stepwise needs a laptop", "<p>It is made for a large window.</p>"],
    old: ["Stepwise needs a recent browser", `<p>This browser cannot run it. Update it, or open Stepwise in a recent Firefox, Chrome, Edge or Safari.</p>${address}`],
    offline: ["Stepwise could not load", '<p>The connection seems to be lost. Check it, then try again.</p><button type="button" class="app-primary">Try again</button>'],
    script: ["Stepwise needs JavaScript", "<p>It is turned off in this browser.</p><p>Turn it on for this website, then reload the page.</p>"],
    missing: ["This page does not exist", '<p>Stepwise has no page at this address.</p><button type="button" class="app-primary">All levels</button>'],
    // The sentence of a level locked on the home screen, which names the level to play.
    locked: ["This level is locked", '<p>Finish 3. The long way to unlock this level.</p><button type="button" class="app-primary">All levels</button>'],
  };
  const [title, body] = texts[kind];
  // What the message is about, in two or three signs, very pale behind it.
  const mark = { script: "JS", missing: "404" }[kind];
  return `<div class="app-screen-message ${kind === "phone" ? "is-phone" : ""}">${mark ? `<div class="message-mark" aria-hidden="true">${mark}</div>` : ""}<img class="message-head" src="world-elements/daylight/logo-disappointed.svg" height="${kind === "phone" ? 64 : 72}" alt=""><div class="message-title">${title}</div>${body}</div>`;
}

const messageWindow = (kind, size, fix, least) => `<div class="app-window" style="width:${size[0]}px;height:${size[1]}px">${appMessage(kind, size, fix, least)}</div>`;

// The window too small, live: drag its corner. Below 800 pixels wide it asks for a computer; from
// 1280 × 720 the level screen comes back as it was. Every screen gives way to it, the manual under
// 800 × 480 alone.
const messageLiveWindow = () => `<div class="message-live" style="width:1024px;height:640px"></div>`;
function messageFill(box) {
  const width = Math.round(box.clientWidth);
  const height = Math.round(box.clientHeight);
  const kind = width >= 1280 && height >= 720 ? "level" : width < 800 ? "phone" : "small";
  if (box.dataset.kind === kind && kind !== "small") return;
  if (box.dataset.kind === "small" && kind === "small") { box.querySelector(".message-size").textContent = `${width} × ${height}`; return; }
  box.dataset.kind = kind;
  box.innerHTML = kind === "level" ? readyWindow() : `<div class="app-window" style="width:100%;height:100%">${appMessage(kind, [width, height])}</div>`;
}
const messageWatch = new ResizeObserver(entries => entries.forEach(entry => messageFill(entry.target)));
new MutationObserver(() => document.querySelectorAll(".message-live:not([data-kind])").forEach(box => { messageFill(box); messageWatch.observe(box); }))
  .observe(document.getElementById("sheet"), { childList: true });
