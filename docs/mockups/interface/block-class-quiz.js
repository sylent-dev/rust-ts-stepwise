// 4. The quiz of the robot: it asks, the class bets, then the number counts up and the robot reacts. A color and
// an emotion for each number.
CLASS_LOOKS.quiz = {
  stops: CLASS_NUMBERS.length * 2,
  draw({ at, shown }) {
    const number = CLASS_NUMBERS[at];
    const answer = number.name ? `<b class="is-name">${number.name}</b>` : `<b data-count>${classDigits(number.value)}</b><span>${number.label}</span>`;
    const bits = number.key === "done" && shown ? `<div class="quiz-bits">${Array.from({ length: 36 }, (_, index) => `<i style="--x:${(index * 37) % 100};--late:${(index * 53) % 90 / 100}s;--bit:var(--paint-${["yellow", "blue", "yellow"][index % 3]})"></i>`).join("")}</div>` : "";
    return `<div class="quiz is-${number.color} ${shown ? "is-shown" : ""} of-${number.key}">${bits}
      <div class="quiz-answer">${shown ? answer : `<b class="quiz-unknown">?</b>`}</div>
      <div class="quiz-robot">
        <p class="class-said">${inFrench(shown ? number.says : number.asks)}${shown && number.key === "stopped" ? "<i></i>" : ""}</p>
        ${classHead(shown ? number.emotion : "curious")}
      </div>
      <div class="quiz-steps"><i>${CLASS_NUMBERS.map((_, index) => `<u class="${index < at || (index === at && shown) ? "is-seen" : ""}"></u>`).join("")}</i>
        ${at === CLASS_NUMBERS.length - 1 && shown ? "" : `<button type="button" data-class="next">${shown ? "Question suivante" : "Voir la réponse"}</button>`}</div>
    </div>`;
  },
  play(screen, { at }) {
    const place = screen.querySelector("[data-count]");
    if (place) countUp(place, CLASS_NUMBERS[at].value);
  },
};
