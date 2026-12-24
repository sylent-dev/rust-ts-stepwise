// The photo of the licence. The learner may choose one: it is drawn again as a cartoon in the browser,
// and never sent. Without one, the robot stands in front of a wall of the game.

// Three times the size of its frame on the card, 232 × 298: what 300 dots per inch print.
const PHOTO = { width: 697, height: 896 };
// What the learner gives. `zoom` is 1 when the photo just fills its frame; `x` and `y`, from 0 to 1, are
// the part of what stands out that is cut on the left and on the top.
const learner = { name: "Camille Moreau", image: undefined, removed: false, zoom: 1, x: 0.5, y: 0.35 };
const diplomaPhotos = {};

// ---- The cartoon, with the steps that OpenCV users know: smooth the colors but keep the edges (a
// bilateral filter), keep a few tones, then draw the edges as lines (a difference of Gaussians).
// `passes` and `near` are how much the colors are smoothed, `tones` how many are kept, `sharp` how
// clear the step between two is, `color` how strong they are; `line` is the width of the lines, `edges` how many are found, `dark` how black they are.
// With `dots`, the colors give way to white, black and a screen of dots of this size between them.
const CARTOONS = {
  anime: { title: "37 · Anime", passes: 6, near: 20, tones: 6, sharp: 6, color: 1.2, line: 1.8, edges: 46, dark: 0.05 },
  comic: { title: "38 · Comic", passes: 7, near: 24, tones: 6, sharp: 12, color: 1.4, line: 2.2, edges: 60, dark: 0.1 },
  manga: { title: "39 · Manga", passes: 7, near: 26, tones: 6, sharp: 6, color: 0, line: 2, edges: 62, dark: 0.1, dots: 10 },
};

const EYE = 0.6;

// Each point becomes the mean of its neighbors of a close color, along the rows then along the columns.
function smoothColors(planes, width, height, passes, near) {
  const reach = 6;
  const alike = Float32Array.from({ length: 1024 }, (_, index) => Math.exp(-(index * 32) / (2 * near * near)));
  const apart = Array.from({ length: 2 * reach + 1 }, (_, index) => Math.exp(-((index - reach) ** 2) / 24));
  let [from, to] = [planes.map(plane => plane.slice()), planes.map(plane => new Float32Array(plane.length))];
  for (let pass = 0; pass < 2 * passes; pass++) {
    const along = pass % 2 === 0;
    const step = along ? 1 : width;
    const [a, b, c] = from;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const here = y * width + x;
      const [place, last] = along ? [x, width - 1] : [y, height - 1];
      const [hereA, hereB, hereC] = [a[here], b[here], c[here]];
      const end = Math.min(reach, last - place);
      let sumA = 0; let sumB = 0; let sumC = 0; let sum = 0;
      for (let away = Math.max(-reach, -place); away <= end; away++) {
        const there = here + away * step;
        const dA = a[there] - hereA; const dB = b[there] - hereB; const dC = c[there] - hereC;
        const weight = alike[Math.min(1023, (dA * dA + 2 * (dB * dB + dC * dC)) >> 5)] * apart[away + reach];
        sumA += a[there] * weight; sumB += b[there] * weight; sumC += c[there] * weight; sum += weight;
      }
      to[0][here] = sumA / sum; to[1][here] = sumB / sum; to[2][here] = sumC / sum;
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
function drawCartoon(canvas, { passes, near, tones, sharp, color, line, edges, dark, dots }) {
  const { width, height } = canvas;
  const pen = canvas.getContext("2d");
  const picture = pen.getImageData(0, 0, width, height);
  const { data } = picture;
  // The light of a point and its two colors: the light alone is cut in tones, and the color of a skin
  // stays its own. The light is counted as the eye does, a step in the dark as much as one in the light,
  // so that the features of a dark face are kept as those of a light one.
  const planes = [0, 1, 2].map(() => new Float32Array(width * height));
  for (let index = 0; index < width * height; index++) {
    const [red, green, blue] = [data[4 * index], data[4 * index + 1], data[4 * index + 2]];
    const light = 0.299 * red + 0.587 * green + 0.114 * blue;
    planes[0][index] = 255 * (light / 255) ** EYE; planes[1][index] = 0.564 * (blue - light); planes[2][index] = 0.713 * (red - light);
  }
  const [hardly] = smoothColors(planes, width, height, 1, near).map(plane => plane.slice());
  const [light, blues, reds] = smoothColors(planes, width, height, passes, near);
  // The lines are read on a picture hardly smoothed, which still has the eyelids and the lips.
  const [thin, wide] = [blurred(hardly, width, height, line), blurred(hardly, width, height, line * 1.6)];
  const ink = channels(INK);
  const tone = 255 / tones;
  const screen = dots && screenOf(light, width, dots);
  for (let index = 0; index < width * height; index++) {
    const nearest = Math.round(light[index] / tone) * tone;
    const flat = nearest + tone / 2 * Math.tanh(sharp * (light[index] - nearest) / tone) / Math.tanh(sharp / 2);
    const shine = 255 * (Math.max(0, flat) / 255) ** (1 / EYE);
    const blue = blues[index] * color; const red = reds[index] * color;
    // Below zero, the point is darker than what is around it by more than a part of its own light: a line
    // shows on a dark skin as on a light one.
    const edge = 100 * (edges * (thin[index] - wide[index]) / (wide[index] + 4) + 0.45);
    const shown = edge > 0 ? 1 : 1 + Math.tanh(dark * edge);
    if (screen) {
      const white = Math.min(shown, screen[index]);
      for (let part = 0; part < 3; part++) data[4 * index + part] = ink[part] + (255 - ink[part]) * white;
      continue;
    }
    // The ink of a line is darker still over a dark color, on which it would not show.
    const depth = Math.min(1, shine / 110) * (1 - shown);
    data[4 * index] = ink[0] * depth + (shine + 1.403 * red) * shown;
    data[4 * index + 1] = ink[1] * depth + (shine - 0.344 * blue - 0.714 * red) * shown;
    data[4 * index + 2] = ink[2] * depth + (shine + 1.773 * blue) * shown;
  }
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
// Every drawing of the photo, then the same ones cut out, once the model has answered: `asIs` and
// `asIsCut`, `anime` and `animeCut`…
let photosDrawn = 0;
async function drawPhotos() {
  const drawing = photosDrawn += 1;
  const drawn = { asIs: framedPhoto() };
  for (const [key, cartoon] of Object.entries(CARTOONS)) {
    drawn[key] = framedPhoto();
    drawCartoon(drawn[key], cartoon);
  }
  for (const [key, canvas] of Object.entries(drawn)) {
    diplomaPhotos[key] = canvas.toDataURL("image/jpeg", 0.92);
    delete diplomaPhotos[`${key}Cut`];
  }
  const person = await personOf(drawn.asIs);
  if (drawing !== photosDrawn) return;
  for (const [key, canvas] of Object.entries(drawn)) diplomaPhotos[`${key}Cut`] = cutOut(canvas, person).toDataURL("image/png");
}
const loadPhoto = address => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => { Object.assign(learner, { image, zoom: 1, x: 0.5, y: 0.35 }); resolve(); };
  image.onerror = reject;
  image.src = address;
});
const SAMPLE_PHOTO = "interface/diploma-portrait.svg";
const diplomaLoaded = Promise.all([loadPhoto(SAMPLE_PHOTO), ...[400, 500, 600, 700].map(weight => document.fonts.load(`${weight} 40px Fredoka`))]).catch(() => {});

// ---- The wall and the floor of the map, behind the robot when there is no photo (chosen on 2026-12-24)
// and, still open, behind the learner cut out of theirs: the floor as high as `--robot-floor`. The drawing is 4 × 6 cells, its wall on the first 4 rows.
function photoWall() {
  const id = `diploma-wall-${sheetsDrawn += 1}`;
  const ground = groundOf(["####", "####", "####", "####", "....", "...."]);
  return `<svg viewBox="16 0 224 384"><rect width="256" height="384" fill="${FLOORS.white.base}"/>
      ${ground.floors.map(({ x, y }) => (x + y) % 2 ? `<rect x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}" fill="${INK}" opacity=".06"/>` : "").join("")}
      ${drawWalls(ground, KEPT, id)}</svg>`;
}

// `back` is what is behind the learner: the background of their photo (`own`) or the wall of the game.
const licencePhoto = (photo, back = chosen.photoBack) => {
  if (photo === "robot") return `<div class="lic-photo is-robot">${photoWall()}<img src="world-elements/daylight/logo-graduate.svg" alt=""></div>`;
  const cut = back === "wall" && diplomaPhotos[`${photo}Cut`];
  return `<div class="lic-photo">${cut ? photoWall() : ""}<img src="${cut || (diplomaPhotos[photo] ?? SAMPLE_PHOTO)}" alt=""></div>`;
};
