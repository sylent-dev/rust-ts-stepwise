// Section: the card of a point of the inspection (step 27k4), open: its settings beside it, then its borders.
SECTIONS.push(["The card of a point of the inspection", () => `
  <div class="card-desk"><div class="card-settings">${[["Border and fonts", "card"], ["Between the lines", "cardspaces"], ["Sizes", "cardsizes"]].map(([title, near]) => `<h4>${title}</h4><div class="page-tabs near-controls">${controls(near)}</div>`).join("")}</div>
  ${cardStates()}</div>
  <p class="motion-intro">The film of the next section follows these settings too. Under here, the borders side by side: a click gives one to the card.</p>
  ${cardBorders()}`]);
