// Section: the session journal (step 27k1, decided on 2026-12-30): its mark on the screens, then its page.
SECTIONS.push(["Session journal", () => `
  <p class="motion-intro">What happens in the game during a session with a class, written down in the browser and exported by hand. Its page, <code>/journal</code>, is told by no screen while the journal is off. The pages are live: start it, export it (a sample file is downloaded), clear it.</p>
  <h3>The mark on the screens</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, a level: before the gear</span>${readyWindow({ header: { journal: true } })}</div>
    <div class="page-slot"><span>1280 × 720, the home screen: before its links</span>${homeWindow({ game: true, chosen: 8, done: 7, open: 8, partial: 8, journal: true })}</div>
    <div class="page-slot"><span>1280 × 720, the title screen: before EN · FR</span>${titleWindow({ returning: true, journal: true })}</div>
    <div class="page-slot"><span>1280 × 720, the manual in its tab, which has no header: beside the name</span>${manualWindow({ journal: true })}</div>
    <div class="page-slot"><span>1280 × 720, the sandbox: as on a level</span>${sandboxWindow({ ...SANDBOX_START, state: "Ready", steps: 0, header: { journal: true } })}</div>
  </div>
  <h3>Its page, /journal</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, off, as it opens the first time: click Start the journal</span>${journalWindow()}</div>
    <div class="page-slot"><span>1280 × 720, just started: nothing to export yet, the main button leads to the levels</span>${journalWindow({ state: "running", events: 0 })}</div>
    <div class="page-slot"><span>1280 × 720, during the session</span>${journalWindow({ state: "running" })}</div>
    <div class="page-slot"><span>1280 × 720, Clear the journal…: its confirmation</span>${journalWindow({ state: "running", clearing: true })}</div>
    <div class="page-slot"><span>1280 × 720, full: it keeps the start of the session</span>${journalWindow({ state: "full" })}</div>
    <div class="page-slot"><span>1280 × 720, the browser refuses the storage</span>${journalWindow({ state: "refused" })}</div>
  </div>
  <h3>In French</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, off</span>${journalWindow({ language: "fr" })}</div>
    <div class="page-slot"><span>1280 × 720, during the session</span>${journalWindow({ language: "fr", state: "running" })}</div>
    <div class="page-slot"><span>1280 × 720, its confirmation</span>${journalWindow({ language: "fr", state: "running", clearing: true })}</div>
    <div class="page-slot"><span>1280 × 720, full</span>${journalWindow({ language: "fr", state: "full" })}</div>
    <div class="page-slot"><span>1280 × 720, the browser refuses the storage</span>${journalWindow({ language: "fr", state: "refused" })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-slot"><span>1920 × 1080: the column keeps its width, in the middle</span>${journalWindow({ state: "running", size: [1920, 1080] })}</div>`]);
