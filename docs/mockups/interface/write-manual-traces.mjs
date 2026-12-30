// Plays every example of the manual with the core of the game, and writes the steps of each to
// manual-traces.js, so that the drawer of the mock-up plays them (block-manual-texts.js). Again when
// the examples change, once `npm run wasm` has built the core in web/:
//
//     node docs/mockups/interface/write-manual-traces.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { initSync, Sandbox } from "../../../web/src/lib/wasm/stepwise.js";

const root = new URL("../../../", import.meta.url);
initSync({ module: readFileSync(new URL("web/src/lib/wasm/stepwise_bg.wasm", root)) });

const FILES = ["your-first-program", "commands", "indentation-and-blocks", "conditions", "loops", "variables", "functions", "conventions", "errors", "the-map"];
// An example that never ends stops here: enough to see it turn.
const LONGEST = 24;
// The events of the core, as the traces of the mock-up name them (block-manual-pages.js).
const ACTIONS = { moved: "forward", "turned-left": "left", "turned-right": "right", "stopped-painting": "stop", "started-erasing": "erase", "stopped-erasing": "unerase", "picked-up": "pick", dropped: "drop" };

function trace(code, map) {
  using sandbox = Sandbox.fromMap(map);
  using run = sandbox.start(code);
  const steps = [];
  while (!run.outcome() && steps.length < LONGEST) {
    const line = run.line - 1;
    const event = run.step();
    const outcome = run.outcome();
    if (event === "started-painting") steps.push([line, `paint:${run.world().robot.tool.color[0]}`]);
    else if (event === "printed") steps.push([line, `print:${run.printed()}`]);
    else steps.push([line, outcome?.type === "failed" ? "fail" : ACTIONS[event] ?? null]);
  }
  return steps;
}

// Keyed by the code of the example, the same in the two languages but for its comments and its texts.
const traces = {};
for (const language of ["en", "fr"]) {
  for (const file of FILES) {
    const markdown = readFileSync(new URL(`web/manual/${language}/${file}.md`, root), "utf8");
    for (const [, code, map] of markdown.matchAll(/^```stepwise.*\n((?:(?!```)[^])*?)\n```\s*\n```map\n([^]*?)\n```$/gm)) traces[code] = trace(code, map);
  }
}
writeFileSync(new URL("manual-traces.js", import.meta.url), `// The steps of the examples of the manual, by their code: written by write-manual-traces.mjs, never by hand.
const MANUAL_TRACES = {
${Object.entries(traces).map(([code, steps]) => `  ${JSON.stringify(code)}: ${JSON.stringify(steps)},`).join("\n")}
};
`);
console.log(`${Object.keys(traces).length} examples`);
