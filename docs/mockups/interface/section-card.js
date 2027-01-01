// Section: the card of a point of the inspection (step 27k4), open: its border, its fonts, its spaces and its sizes.
SECTIONS.push(["The card of a point of the inspection", () => `
  <p class="motion-intro">The card 70, on the left with its progress along its top. Everything here changes the three cards at once, and the one of the film in the next section.</p>
  ${[["Border and fonts", "card"], ["Between the lines", "cardspaces"], ["Sizes", "cardsizes"]].map(([title, near]) => `<h4 class="card-controls">${title}</h4><div class="page-tabs near-controls">${controls(near)}</div>`).join("")}
  ${cardStates()}
  <h3>The borders, side by side</h3>
  <p class="motion-intro">A click gives one to the card; the slider « Card, border » makes them all thicker or thinner.</p>
  ${cardBorders()}`]);
