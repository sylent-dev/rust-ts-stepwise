// Still open: the look of the chapters on the path, numbered from 16 (1 to 3 were the layouts of the path,
// 4 to 15 names of chapters, withdrawn), by how far they go: calm, warm, explosive, and for fun. Each window
// of the home screen takes the one of the list "Chapters" at the top of the page, but for the windows that
// compare them (block-home-looks.css).
const HOME_BAND_LOOKS = {
  today: "Today",
  "roman-end": "16. Calm · a Roman numeral, faint, at the end",
  "roman-under": "17. Calm · a Roman numeral, faint, under the name",
  "chapter-line": "18. Calm · Chapter I over the name",
  "roman-amber": "19. Warm · a large Roman numeral in amber",
  signpost: "20. Warm · signposts",
  ribbon: "21. Warm · ribbons",
  hollow: "22. Explosive · a giant hollow numeral",
  milestone: "23. Explosive · milestones",
  stroke: "24. Explosive · paint strokes",
  neon: "25. For fun · neon",
  badge: "26. For fun · badges",
  room: "27. For fun · rooms of the map",
};

const homeLook = () => typeof chosen === "undefined" ? "today" : chosen.chapterLook;
