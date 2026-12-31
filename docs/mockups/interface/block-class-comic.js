// 7. The comic: the session told on one page, a panel at a time.
const comicPanels = () => {
  const digits = key => `<b>${classDigits(classNumber(key).value)}</b>`;
  return [
    ["start is-yellow", "excited", `${digits("programs")} programmes !`, inFrench(classNumber("programs").says), "Ce jour-là, dans une salle de classe…"],
    ["road is-blue", "tired", `${digits("steps")} pas !`, `${digits("cells")} cases. Ouf.`],
    ["book is-teal", "reading", `${digits("manual")} coups d’œil au manuel…`, `…et ${digits("hints")} indices. Chut.`],
    ["stop is-red", "shocked", `${digits("stopped")} arrêts avant la fi`],
    ["hunt is-yellow", "determined", "Chasse aux bugs !", `${digits("hardest")} programmes. Rien lâché.`, "Pendant ce temps, au niveau 6…"],
    ["star is-blue", "star", "Un nom mal écrit", `${digits("star")} fois. Des autographes ?`, "L’erreur star fait son entrée"],
    ["bonk is-red", "dizzy", `${digits("walls")} murs.`, "Un toutes les 29 secondes. Aïe.", "Soudain…"],
    ["end is-teal", "proud", `${digits("done")} niveaux terminés !`, "Je suis fier de vous.", "À suivre…"],
  ];
};
const comicPanel = ([place, emotion, first, second, caption]) => `<div class="comic-panel ${place.split(" ").map((name, index) => index ? name : `at-${name}`).join(" ")}">
  ${caption ? `<em>${caption}</em>` : ""}
  ${place.startsWith("bonk") ? `<div class="comic-crash">${appCell({ robot: "east" })}<i>BONK !</i>${appCell({ wall: true })}</div>` : ""}
  ${classHead(emotion)}<div class="comic-said"><p class="class-said">${inFrench(first)}</p>${second ? `<p class="class-said">${inFrench(second)}</p>` : ""}</div></div>`;
CLASS_LOOKS.comic = {
  stops: 8,
  draw: ({ at, shown }) => {
    const seen = at * 2 + Number(shown);
    return `<div class="comic">${comicPanels().map((panel, index) => index <= seen
      ? comicPanel([index === seen ? `${panel[0]} is-new` : panel[0], ...panel.slice(1)])
      : `<div class="comic-panel is-blank at-${panel[0].split(" ")[0]}">${index === seen + 1 ? `<button type="button" data-class="next">Case suivante</button>` : ""}</div>`).join("")}</div>`;
  },
};
