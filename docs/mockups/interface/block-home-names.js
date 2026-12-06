// Still open: the names of the eleven chapters, in proposals numbered from 4 (1 to 3 were the layouts of the
// path), by how far they go: calm, warm, explosive, and for fun. Each name in a plain English that a
// French-speaking learner knows, without idioms (the rule of 2026-11-29), and none says a word of the
// language that its chapter brings. Chosen with the list "Chapter names" at the top of the page.
const HOME_NAME_SETS = {
  today: { group: "Today", title: "Today's names", text: "the names chosen on 2026-11-29", names: HOME_GAME.map(chapter => chapter.name) },
  plain: { group: "Calm", title: "4. Plain words", text: "says what the robot does, in a short sentence", names: ["Hello, robot", "Once more", "Paint the floor", "Look first", "Two questions at once", "Until the end", "Carry it", "Keep count", "Numbers at work", "New words for the robot", "Show what you know"] },
  word: { group: "Calm", title: "5. One word", text: "one verb per chapter", names: ["Move", "Again", "Paint", "Choose", "Combine", "Persist", "Carry", "Count", "Calculate", "Teach", "Master"] },
  questions: { group: "Calm", title: "6. Questions", text: "the question that the chapter answers", names: ["Can it move?", "How many times?", "What color?", "What's ahead?", "Two at once?", "How long?", "Where does it go?", "How many?", "How much?", "Can you teach it?", "Ready?"] },
  day: { group: "Warm", title: "7. A robot's day", text: "from the morning to the exam", names: ["Good morning", "The daily routine", "Paint day", "Look out!", "Big decisions", "Almost there", "The mail robot", "The notebook", "Math class", "Robot school", "Exam day"] },
  workshop: { group: "Warm", title: "8. The workshop", text: "the robot as a craftsman", names: ["First gear", "The machine", "Fresh paint", "Sensors on", "Mix them up", "Nonstop", "Boxes everywhere", "Tally", "The calculator", "Toolbox", "Masterpiece"] },
  journey: { group: "Warm", title: "9. The journey", text: "the path as a road", names: ["Departure", "The long road", "Painted roads", "Crossroads", "Many roads", "To the end of the road", "Travel bags", "Milestones", "Distances", "Shortcuts", "The summit"] },
  shout: { group: "Explosive", title: "10. Shout it", text: "short, loud, with exclamation marks", names: ["Go, robot, go!", "Again! Again!", "Splash!", "Hmm…", "Yes? No? Both!", "Never stop!", "Catch!", "1, 2, 3!", "Boom, math!", "Abracadabra!", "Boss level!"] },
  sounds: { group: "Explosive", title: "11. Sound effects", text: "the noise of each chapter", names: ["Beep beep", "Clack clack clack", "Splat", "Bzzt?", "Ding ding", "Vroom", "Thunk", "Tick tock", "Ka-ching", "Zap!", "Kaboom"] },
  hero: { group: "Explosive", title: "12. Superhero", text: "the robot gains its powers", names: ["The robot awakens", "Super copy", "Captain Paint", "Robot vision", "Logic power", "Unstoppable", "Super delivery", "Robot memory", "Math power", "Superpowers", "The last battle"] },
  space: { group: "For fun", title: "13. Space mission", text: "the robot as an astronaut", names: ["Liftoff", "In orbit", "Stardust", "Radar", "Mission control", "Deep space", "Cargo", "The logbook", "Star math", "Autopilot", "Moon landing"] },
  kitchen: { group: "For fun", title: "14. In the kitchen", text: "the robot as a cook", names: ["Hello, chef", "Stir, stir, stir", "Icing", "Taste first", "Sweet or salty", "Until it boils", "Plates to carry", "Weigh it", "Half the recipe", "Your own recipe", "Master chef"] },
  tale: { group: "For fun", title: "15. A fairy tale", text: "the path as a quest", names: ["Once upon a robot", "The endless hall", "The painted kingdom", "The two doors", "The riddle gate", "The long march", "The messenger", "The keeper of numbers", "The magic numbers", "The book of spells", "The dragon"] },
};

// What each chapter brings, to compare the names with: never shown to the learner.
const HOME_NAME_TOPICS = ["the first moves", "repeating a block", "the brush and the eraser", "the sensors, deciding", "conditions combined", "a loop until a condition", "carrying items", "variables, counting, printing", "the operations", "functions", "every idea mixed"];

// The name of a chapter of the game in the proposal chosen; the samples keep theirs.
const homeChapterName = (chapters, index) => {
  const set = HOME_NAME_SETS[typeof chosen === "undefined" ? "today" : chosen.chapterNames];
  return chapters === HOME_GAME && set ? set.names[index] : chapters[index].name;
};

// The proposals side by side, a table per group.
const homeNamesTables = () => [...new Set(Object.values(HOME_NAME_SETS).map(set => set.group))].filter(group => group !== "Today").map(group => {
  const sets = Object.values(HOME_NAME_SETS).filter(set => set.group === group);
  return `<div class="page-slot"><span>${group}</span><table class="home-names">
    <thead><tr><th>Brings</th><th>Today</th>${sets.map(set => `<th>${set.title}<small>${set.text}</small></th>`).join("")}</tr></thead>
    <tbody>${HOME_NAME_TOPICS.map((topic, index) => `<tr><td>${topic}</td><td>${HOME_NAME_SETS.today.names[index]}</td>${sets.map(set => `<td>${set.names[index]}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}).join("");
