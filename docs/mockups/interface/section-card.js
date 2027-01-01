// Sections: the card of a point of the inspection (step 27k4), open: how it says the times of an error, its layouts, then the one chosen, its settings
// beside it, and its borders.
SECTIONS.push(["The card of an error: how many times", () => `
  <p class="motion-intro">Before the button, once inspected, then the hardest level, which has a name for an answer too. A click gives one to the card of the next section and to the film.</p>
  ${cardTimes()}
  <details class="card-set-aside"><summary>The layouts of the card, the riddle (89) among them</summary>
  <p class="motion-intro">What was counted comes first, or its number (89, a riddle). Each layout before the button, once inspected, then with the name of an error. A click gives one to the card of the next section and to the film.</p>
  ${cardLayouts()}</details>`]);
SECTIONS.push(["The card of a point, and its settings", () => `
  <div class="card-desk"><div class="card-settings">${[["Layout, border and fonts", "card"], ["Between the lines", "cardspaces"], ["Sizes", "cardsizes"]].map(([title, near]) => `<h4>${title}</h4><div class="page-tabs near-controls">${controls(near)}</div>`).join("")}</div>
  ${cardStates()}</div>
  <p class="motion-intro">The film of the next section follows these settings too. Under here, the borders side by side: a click gives one to the card.</p>
  ${cardBorders()}`]);
