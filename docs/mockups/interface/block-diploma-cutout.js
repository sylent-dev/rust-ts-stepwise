// The learner cut out of their photo, to stand in front of the wall of the game as the robot does. A small
// model (MediaPipe Selfie Segmentation, Apache 2.0, 460 kB) says which points are the person; it runs in the
// browser with ONNX Runtime Web (MIT, 3.8 MB once compressed). Not with the library of MediaPipe itself,
// which reports its use to Google. Both are read from their websites while the owner chooses; the photo
// never leaves the page.
const CUT_OUT = {
  runtime: "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/",
  model: "https://huggingface.co/onnx-community/mediapipe_selfie_segmentation/resolve/main/onnx/model.onnx",
  side: 256,
};
let cutter;
const loadCutter = () => cutter ??= new Promise((resolve, reject) => {
  const script = Object.assign(document.createElement("script"), { src: `${CUT_OUT.runtime}ort.wasm.min.js`, crossOrigin: "anonymous", onload: resolve, onerror: reject });
  document.head.append(script);
}).then(() => {
  Object.assign(ort.env.wasm, { wasmPaths: CUT_OUT.runtime, numThreads: 1 });
  return ort.InferenceSession.create(CUT_OUT.model, { executionProviders: ["wasm"] });
});

// The person of `photo`, white and opaque on nothing, at the size of the photo.
async function personOf(photo) {
  const { side } = CUT_OUT;
  const session = await loadCutter();
  const small = Object.assign(document.createElement("canvas"), { width: side, height: side });
  const pen = small.getContext("2d", { willReadFrequently: true });
  pen.imageSmoothingQuality = "high";
  pen.drawImage(photo, 0, 0, side, side);
  const { data } = pen.getImageData(0, 0, side, side);
  const input = new Float32Array(3 * side * side);
  for (let index = 0; index < side * side; index++) for (let part = 0; part < 3; part++) input[part * side * side + index] = data[4 * index + part] / 255;
  const result = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, side, side]) });
  const sure = blurred(Float32Array.from(result[session.outputNames[0]].data), side, side, 1);
  const picture = new ImageData(side, side);
  sure.forEach((value, index) => {
    const part = Math.min(1, Math.max(0, (value - 0.42) / 0.16));
    picture.data.set([255, 255, 255, 255 * part * part * (3 - 2 * part)], 4 * index);
  });
  pen.putImageData(picture, 0, 0);
  const person = Object.assign(document.createElement("canvas"), PHOTO);
  person.getContext("2d").drawImage(small, 0, 0, PHOTO.width, PHOTO.height);
  return person;
}

// A drawing of the photo kept inside `person`, with the white edge that the robot has too.
function cutOut(drawn, person) {
  const inside = Object.assign(document.createElement("canvas"), PHOTO);
  const cut = inside.getContext("2d");
  cut.drawImage(drawn, 0, 0);
  cut.globalCompositeOperation = "destination-in";
  cut.drawImage(person, 0, 0);
  const made = Object.assign(document.createElement("canvas"), PHOTO);
  const pen = made.getContext("2d");
  const edge = 11;
  for (let step = 0; step < 32; step++) pen.drawImage(person, edge * Math.cos(step * Math.PI / 16), edge * Math.sin(step * Math.PI / 16));
  pen.drawImage(inside, 0, 0);
  return made;
}
