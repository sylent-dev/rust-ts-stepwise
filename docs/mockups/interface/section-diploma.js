// Section: the diploma, once every level is done (step 27i).
SECTIONS.push(["Diploma", () => `
  <p class="motion-intro">One A4 sheet, to download as a PDF once the 70 levels are done. <b>${DIPLOMA_LOOKS[chosen.diploma].title}</b>: ${DIPLOMA_LOOKS[chosen.diploma].says}</p>
  <div class="page-row diploma-slots">
    <div class="page-slot"><span>In English, with the name of the learner</span>${appDiploma({ name: "Camille Moreau" })}</div>
    <div class="page-slot"><span>In French, with a long name</span>${appDiploma({ language: "fr", name: "Maximilien de La Rochefoucauld" })}</div>
    <div class="page-slot"><span>Without a name: a place to write it by hand</span>${appDiploma({})}</div>
  </div>`]);
