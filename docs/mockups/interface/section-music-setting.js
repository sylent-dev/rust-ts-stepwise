// Section, open at step 28a: how the music is turned on, chosen with the tab "Music setting" at the
// top of the page. A: a setting Music of its own, beside Sounds, both off by default, so that a
// learner may keep the sounds of a run without the music while they think. B: Sounds alone, which
// turns the music on with the sounds. C: Sounds in three choices, the music only with the sounds.
// Every window is live: a click moves the fill of a setting, as in the section Settings.
SECTIONS.push(["Open: the setting of the music", () => `<div class="page-row">
  <div class="page-slot"><span>1280 × 720, the gear of the title screen: the settings as they are at first</span>${titleWindow({ returning: true, settings: true, overlay: appSettings() })}</div>
  <div class="page-slot"><span>1280 × 720, the gear of the level screen: the sounds and the music on</span>${readyWindow({ header: { settings: true }, overlay: appSettings({ sounds: true, music: true }) })}</div>
</div>`]);
