// How the licence says that the 70 levels are done: quietly, or not at all (the owner, 2026-12-24, over
// six stamps in paint, too messy beside the rest of the card). Ten to compare, each { title, says } and
// what it adds: `card` in the card, `head` in its header, `field` as one more field.
const SEVENTY = {
  none: { title: "27 · Nothing", says: "The card alone: 70 is only in its number and in the last line, for who looks for it." },
  side: {
    title: "28 · On the right side", says: "Small, along the right side, read from the bottom to the top.",
    card: text => `<p class="seventy-side">${text}</p>`,
  },
  photo: {
    title: "29 · Along the photo", says: "Small, between the edge of the card and the photo, as the credit of a photo in a newspaper.",
    card: text => `<p class="seventy-side is-photo">${text}</p>`,
  },
  band: {
    title: "30 · Yellow edge", says: "The right edge of the card in the yellow of the paint, the text along it.",
    card: text => `<p class="seventy-side is-band">${text}</p>`,
  },
  corner: {
    title: "31 · Corner at 45°", says: "A yellow ribbon across the corner at the bottom, the text at 45 degrees.",
    card: text => `<p class="seventy-corner">${text}</p>`,
  },
  field: {
    title: "32 · One more field", says: "A field as the others: Levels, 70 out of 70.",
    field: true,
  },
  head: {
    title: "33 · In the header", says: "Small, in the header, beside the robot.",
    head: text => `<small>${text.replace(/ (?=\S+$)/, "<br>")}</small>`,
  },
  ghost: {
    title: "34 · Watermark", says: "A large 70, so pale that it is seen after the rest, as the watermark of a real licence.",
    card: () => "<b class=\"seventy-ghost\">70</b>",
  },
  line: {
    title: "35 · Tiny line", says: "The line over the last block is made of the text again and again, in tiny letters, as on a banknote.",
    card: text => `<p class="seventy-line">${Array(12).fill(text).join(" · ")}</p>`,
  },
  tiles: {
    title: "36 · 70 tiles", says: "Seventy small tiles, one for each level, painted, as the chip of a card.",
    card: () => `<div class="seventy-tiles">${"<i></i>".repeat(70)}</div>`,
  },
};
