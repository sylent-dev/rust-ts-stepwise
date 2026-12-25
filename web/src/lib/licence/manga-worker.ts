// The thread that draws a photo as a manga (see photo-drawing.ts): it takes the points of one
// photo, and gives back the ink of each.

import { mangaInk } from './manga.ts';
import type { Picture } from './picture.ts';

addEventListener('message', ({ data: photo }: MessageEvent<Picture>) => {
	const ink = mangaInk(photo);
	postMessage(ink, { transfer: [ink.buffer] });
});
