// A picture as its points, which a canvas gives and takes, and a picture made smaller.

/** The points of a picture: four numbers each, its red, its green, its blue and its opacity. */
export type Picture = Pick<ImageData, 'width' | 'height' | 'data'>;

/**
 * A picture to draw `width` points wide: itself, or halved until it is less than twice as wide.
 * Firefox and Safari skip points as they draw a picture much smaller, which breaks the lines and the
 * dots of a manga; halved, each point is the mean of four.
 */
export function halvedFor(picture: HTMLCanvasElement, width: number): HTMLCanvasElement {
	if (picture.width < 2 * width) return picture;
	const half = document.createElement('canvas');
	half.width = Math.ceil(picture.width / 2);
	half.height = Math.ceil(picture.height / 2);
	const pen = half.getContext('2d');
	if (!pen) return picture;
	pen.drawImage(picture, 0, 0, half.width, half.height);
	return halvedFor(half, width);
}
