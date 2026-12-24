// The photo of the licence. The learner may choose one: it is drawn again as a manga in the browser, and
// never sent (the owner, 2026-12-24, over an anime in colors, a comic and a model that draws the face
// again). Without one, the robot stands in front of a wall and of the floor of the game.

// Three times the size of its frame on the card, 232 × 298: what 300 dots per inch print.
const PHOTO = { width: 697, height: 896 };
// What the learner gives. `zoom` is 1 when the photo just fills its frame; `x` and `y`, from 0 to 1, are
// the part of what stands out that is cut on the left and on the top; `drawn` is the address of the manga.
const learner = { name: "Camille Moreau", image: undefined, removed: false, zoom: 1, x: 0.5, y: 0.35, drawn: undefined };

// How the manga is drawn, with the steps that OpenCV users know: smooth the light but keep the edges (a
// bilateral filter), draw the edges as lines (a difference of Gaussians), and fill what is left with white,
// two screens of dots, or ink. `passes` and `near` are how much the light is smoothed; `line` is the width
// of the lines, `edges` how many are found, `dark` how black they are; `dots` is the size of the screen.
const MANGA = { passes: 7, near: 26, line: 2, edges: 62, dark: 0.1, dots: 10 };
// The light is counted as the eye does, a step in the dark as much as one in the light, so that the
// features of a dark face are kept as those of a light one.
const EYE = 0.6;

// Each point becomes the mean of its neighbors of a close light, along the rows then along the columns.
function smoothLight(light, width, height, passes, near) {
  const reach = 6;
  const alike = Float32Array.from({ length: 256 }, (_, apart) => Math.exp(-(apart * apart) / (2 * near * near)));
  const close = Array.from({ length: 2 * reach + 1 }, (_, index) => Math.exp(-((index - reach) ** 2) / 24));
  let [from, to] = [light.slice(), new Float32Array(light.length)];
  for (let pass = 0; pass < 2 * passes; pass++) {
    const along = pass % 2 === 0;
    const step = along ? 1 : width;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const here = y * width + x;
      const [place, last] = along ? [x, width - 1] : [y, height - 1];
      const own = from[here];
      const end = Math.min(reach, last - place);
      let total = 0; let sum = 0;
      for (let away = Math.max(-reach, -place); away <= end; away++) {
        const value = from[here + away * step];
        const weight = alike[Math.abs(value - own) | 0] * close[away + reach];
        total += value * weight; sum += weight;
      }
      to[here] = total / sum;
    }
    [from, to] = [to, from];
  }
  return from;
}
function blurred(plane, width, height, spread) {
  const reach = Math.ceil(spread * 2.5);
  const kernel = Array.from({ length: 2 * reach + 1 }, (_, index) => Math.exp(-((index - reach) ** 2) / (2 * spread * spread)));
  const total = kernel.reduce((sum, value) => sum + value, 0);
  const pass = (from, step, place, last) => from.map((_, here) => {
    const at = place(here);
    let sum = 0;
    for (let away = -reach; away <= reach; away++) sum += from[here + (Math.min(last, Math.max(0, at + away)) - at) * step] * kernel[away + reach];
    return sum / total;
  });
  return pass(pass(plane, 1, here => here % width, width - 1), width, here => Math.floor(here / width), height - 1);
}
// White, two screens of dots at 45 degrees, or black, from the darkest and the lightest of this photo: 1 is
// white and 0 is ink.
function screenOf(light, width, dots) {
  const sorted = Float32Array.from(light).sort();
  const [low, high] = [0.04, 0.9].map(part => sorted[Math.floor(sorted.length * part)]);
  return light.map((value, index) => {
    const tone = (value - low) / Math.max(1, high - low);
    if (tone > 0.74) return 1;
    if (tone < 0.2) return 0;
    const [x, y] = [index % width, Math.floor(index / width)];
    const wave = 0.5 + (Math.cos((x + y) * Math.PI / dots) + Math.cos((x - y) * Math.PI / dots)) / 4;
    return 1 / (1 + Math.exp((wave - (tone > 0.5 ? 0.8 : 0.6)) * 26));
  });
}
function drawManga(canvas, { passes, near, line, edges, dark, dots } = MANGA) {
  const { width, height } = canvas;
  const pen = canvas.getContext("2d");
  const picture = pen.getImageData(0, 0, width, height);
  const { data } = picture;
  const light = Float32Array.from({ length: width * height }, (_, index) =>
    255 * ((0.299 * data[4 * index] + 0.587 * data[4 * index + 1] + 0.114 * data[4 * index + 2]) / 255) ** EYE);
  const screen = screenOf(smoothLight(light, width, height, passes, near), width, dots);
  // The lines are read on a picture hardly smoothed, which still has the eyelids and the lips.
  const hardly = smoothLight(light, width, height, 1, near);
  const [thin, wide] = [blurred(hardly, width, height, line), blurred(hardly, width, height, line * 1.6)];
  const ink = channels(INK);
  screen.forEach((white, index) => {
    // Below zero, the point is darker than what is around it by more than a part of its own light: a line
    // shows on a dark skin as on a light one.
    const edge = 100 * (edges * (thin[index] - wide[index]) / (wide[index] + 4) + 0.45);
    const shown = Math.min(white, edge > 0 ? 1 : 1 + Math.tanh(dark * edge));
    for (let part = 0; part < 3; part++) data[4 * index + part] = ink[part] + (255 - ink[part]) * shown;
  });
  pen.putImageData(picture, 0, 0);
}

// The photo in its frame, as the learner placed it.
function framedPhoto() {
  const { image, zoom, x, y } = learner;
  const canvas = Object.assign(document.createElement("canvas"), PHOTO);
  const scale = Math.max(PHOTO.width / image.width, PHOTO.height / image.height) * zoom;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, PHOTO.width, PHOTO.height);
  pen.imageSmoothingQuality = "high";
  pen.drawImage(image, (PHOTO.width - image.width * scale) * x, (PHOTO.height - image.height * scale) * y, image.width * scale, image.height * scale);
  return canvas;
}
function drawPhoto() {
  const canvas = framedPhoto();
  drawManga(canvas);
  learner.drawn = canvas.toDataURL("image/png");
}
const loadPhoto = address => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => { Object.assign(learner, { image, removed: false, zoom: 1, x: 0.5, y: 0.35 }); drawPhoto(); resolve(); };
  image.onerror = reject;
  image.src = address;
});
const diplomaLoaded = Promise.all([loadPhoto("interface/diploma-portrait.svg"), ...[400, 500, 600, 700].map(weight => document.fonts.load(`${weight} 40px Fredoka`))]).catch(() => {});

// The wall and the floor of the map behind the robot (chosen on 2026-12-24, its floor tuned by eye). The
// drawing is 4 × 6 cells, its wall on the first 4 rows.
function photoWall() {
  const id = `diploma-wall-${sheetsDrawn += 1}`;
  const ground = groundOf(["####", "####", "####", "####", "....", "...."]);
  return `<svg viewBox="16 0 224 384"><rect width="256" height="384" fill="${FLOORS.white.base}"/>
      ${ground.floors.map(({ x, y }) => (x + y) % 2 ? `<rect x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}" fill="${INK}" opacity=".06"/>` : "").join("")}
      ${drawWalls(ground, KEPT, id)}</svg>`;
}

const licencePhoto = photo => photo
  ? `<div class="lic-photo"><img src="${learner.drawn}" alt=""></div>`
  : `<div class="lic-photo is-robot">${photoWall()}<img src="world-elements/daylight/logo-graduate.svg" alt=""></div>`;
