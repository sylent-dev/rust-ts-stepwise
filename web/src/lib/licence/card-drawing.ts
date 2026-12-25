// The card of the licence, drawn on a canvas (see Robot driving licence in specs.md and in
// docs/technical-choices.md): the same drawing for its preview in the panel and for the sheet that
// is printed, whatever its size. The reference is the section *Robot driving licence* of
// docs/mockups/interface.html, whose measures these are, in the units of the card.

import type { Notion } from '#lib/core/core.ts';
import type { CardParts } from './card-parts.ts';
import type { CardTexts } from './card-texts.ts';
import { licenceNumber, machineLines } from './licence-number.ts';
import type { Licence } from './licence.ts';
import { halvedFor } from './picture.ts';

/** The card, in the proportions of a card of a wallet, and the radius of its corners. */
export const CARD = { width: 960, height: 605, radius: 34 };

/** What the drawings of the licence are made with. */
export type Pen = CanvasRenderingContext2D;

/** The distance from the sides of the card to what it holds. */
const MARGIN = 40;

/** The band of the title, along the top: the size of its text, as wide as `room` at most. */
const TITLE = { height: 106, baseline: 72.5, size: 54, room: 760 };

/** The height of the logo in that band, and its top. */
const LOGO = { height: 60, top: 23 };

/** The frame of the photo, and the line of ink that goes around a photo. */
export const PHOTO_FRAME = { left: MARGIN, top: 142, width: 232, height: 298, radius: 12, line: 3 };

/**
 * The two columns of what the card says, and how wide a text over both of them may be: short of the
 * margin, since Chromium rounds the width of each letter, and writes a long name, in small letters,
 * up to 16 units wider than it was measured at its full size.
 */
const COLUMNS = { left: 312, right: 615, room: 584 };

/**
 * The baseline of the label of the name, the top of the name under it, a line of text as high as its
 * size, which a long name has smaller, and the line to write a name on.
 */
const NAME = { label: 151, top: 155, size: 62, line: 214 };

/** The size of a label, above what it names. */
const LABEL_SIZE = 17;

/**
 * The rows under the name: the baselines of their labels, then how far under it each text stands,
 * and its size.
 */
const ROWS = { first: 261, second: 327.5, third: 394, textUnder: 28, size: 25 };

/**
 * What the learner drives with, as the categories of vehicles of a real licence, each on a chip
 * with its letter: words of the language of the five parts of the game.
 */
const DRIVES_WITH = [
	{ letter: 'A', word: 'repeat' },
	{ letter: 'B', word: 'if' },
	{ letter: 'C', word: 'while' },
	{ letter: 'D', word: 'let' },
	{ letter: 'E', word: 'function' }
] as const satisfies readonly { letter: string; word: Notion }[];

/**
 * Such a chip: its place, the baseline and the size of its texts, the room beside them, and the gap
 * to the next one.
 */
const CHIP = {
	top: 398,
	height: 33,
	radius: 7,
	baseline: 421,
	size: 20,
	letterRoom: 11,
	wordRoom: 8,
	end: 11,
	gap: 8
};

/** The band of the two lines for the machines, along the bottom. */
const MACHINE = { height: 116, baselines: [538, 576], size: 27, tracking: 0.54 } as const;

/**
 * The ribbon across the bottom right corner: its middle from the right and from the bottom of the
 * card, its length, past both sides, and its width; its text, as long as `room` at most.
 */
const RIBBON = { right: 73, bottom: 76, length: 330, width: 36, size: 16, room: 180 };

/** The weights of the texts, those of the design system (`--weight-text`…). */
const WEIGHT = { text: 400, control: 500, strong: 600 } as const;

/** How a text is written: its place on its baseline, its left unless `align` says its middle. */
interface Line {
	readonly x: number;
	readonly y: number;
	readonly size: number;
	readonly weight: number;
	readonly color: string;
	readonly align?: 'left' | 'center';
}

/** What measures a text: a pen, or less. */
export interface Ruler {
	font: string;
	measureText(text: string): { readonly width: number };
}

/** Gives the pen the font of a text. */
function setFont(pen: Pick<Ruler, 'font'>, font: string, weight: number, size: number): void {
	pen.font = `${weight} ${size}px ${font}`;
}

/** Writes a text on one line. */
export function write(
	pen: Pen,
	font: string,
	text: string,
	{ x, y, size, weight, color, align = 'left' }: Line
): void {
	setFont(pen, font, weight, size);
	pen.fillStyle = color;
	pen.textAlign = align;
	pen.fillText(text, x, y);
}

/** The size at which a text fits in `room`: `size`, or less for a text that is longer. */
export function fittingSize(
	pen: Ruler,
	font: string,
	text: string,
	{ size, weight, room }: { size: number; weight: number; room: number }
): number {
	setFont(pen, font, weight, size);
	return Math.min(size, (size * room) / Math.max(1, pen.measureText(text).width));
}

/** Fills a rectangle with rounded corners. */
function fillRounded(
	pen: Pen,
	color: string,
	[x, y, width, height]: readonly [number, number, number, number],
	radius: number | number[]
): void {
	pen.fillStyle = color;
	pen.beginPath();
	pen.roundRect(x, y, width, height, radius);
	pen.fill();
}

/** What the card of a learner holds. */
export interface CardContent {
	readonly licence: Licence;
	readonly texts: CardTexts;
	/** Their photo, in the proportions of its frame; without one, the robot stands there. */
	readonly photo: HTMLCanvasElement | undefined;
}

/** Draws a card, its top left corner at the origin of the pen. */
export function drawCard(pen: Pen, { licence, texts, photo }: CardContent, parts: CardParts): void {
	pen.save();
	pen.beginPath();
	pen.roundRect(0, 0, CARD.width, CARD.height, CARD.radius);
	pen.clip();
	pen.fillStyle = parts.colors.card;
	pen.fillRect(0, 0, CARD.width, CARD.height);
	drawTitle(pen, texts, parts);
	drawPhoto(pen, photo, parts);
	drawName(pen, licence, texts, parts);
	drawRows(pen, licence, texts, parts);
	drawChips(pen, parts);
	drawMachineLines(pen, licence, parts);
	drawRibbon(pen, texts, parts);
	pen.restore();
}

/** The band of the title, with the logo at its right end. */
function drawTitle(pen: Pen, { title }: CardTexts, { font, colors, logo }: CardParts): void {
	pen.fillStyle = colors.ink;
	pen.fillRect(0, 0, CARD.width, TITLE.height);
	const size = fittingSize(pen, font, title, { ...TITLE, weight: WEIGHT.strong });
	const line = { x: MARGIN, y: TITLE.baseline, size, weight: WEIGHT.strong, color: colors.card };
	write(pen, font, title, line);
	const width = (LOGO.height * logo.width) / logo.height;
	pen.drawImage(logo, CARD.width - MARGIN - width, LOGO.top, width, LOGO.height);
}

/**
 * The photo in its frame, with a line around it, so that a white background never melts into the
 * card; or the robot with its graduation cap.
 */
function drawPhoto(
	pen: Pen,
	photo: HTMLCanvasElement | undefined,
	{ colors, robot }: CardParts
): void {
	const { left, top, width, height, radius, line } = PHOTO_FRAME;
	pen.save();
	pen.beginPath();
	pen.roundRect(left, top, width, height, radius);
	pen.clip();
	if (photo) {
		// How many points of the canvas a unit of the card takes, in the preview as on the sheet.
		const scale = pen.getTransform().a;
		pen.drawImage(halvedFor(photo, width * scale), left, top, width, height);
		pen.strokeStyle = colors.ink;
		// Its outer half is cut with the photo.
		pen.lineWidth = 2 * line;
		pen.stroke();
	} else {
		pen.drawImage(robot, left, top, width, height);
	}
	pen.restore();
}

/** Writes the label of a text, small and gray, above it. */
function writeLabel(pen: Pen, { font, colors }: CardParts, text: string, x: number, y: number) {
	write(pen, font, text, { x, y, size: LABEL_SIZE, weight: WEIGHT.text, color: colors.weak });
}

/** The name, smaller when it is long, never cut; without one, a dotted line to write it on. */
function drawName(pen: Pen, licence: Licence, texts: CardTexts, parts: CardParts): void {
	const { font, colors } = parts;
	const x = COLUMNS.left;
	writeLabel(pen, parts, texts.name, x, NAME.label);
	const name = licence.name.trim();
	if (name === '') {
		drawDottedLine(pen, colors.line, x, NAME.line, COLUMNS.room);
		return;
	}
	const fit = { size: NAME.size, weight: WEIGHT.strong, room: COLUMNS.room };
	const size = fittingSize(pen, font, name, fit);
	write(pen, font, name, { x, y: NAME.top + size, size, weight: WEIGHT.strong, color: colors.ink });
}

/** The width of the dots of the line, and the distance from one to the next. */
const DOTS = { width: 3, apart: 6 };

function drawDottedLine(pen: Pen, color: string, x: number, y: number, length: number): void {
	pen.save();
	pen.strokeStyle = color;
	pen.lineWidth = DOTS.width;
	pen.lineCap = 'round';
	// A dash of no length, its two ends round: a dot.
	pen.setLineDash([0, DOTS.apart]);
	pen.beginPath();
	pen.moveTo(x + DOTS.width / 2, y);
	pen.lineTo(x + length, y);
	pen.stroke();
	pen.restore();
}

/** The two rows of two columns, each text under its label, then the label of the chips. */
function drawRows(pen: Pen, licence: Licence, texts: CardTexts, parts: CardParts): void {
	const { font, colors } = parts;
	const { left, right } = COLUMNS;
	const placed = [
		[left, ROWS.first, texts.since, texts.day],
		[right, ROWS.first, texts.until, texts.nextLevel],
		[left, ROWS.second, texts.vehicle, texts.robot],
		[right, ROWS.second, texts.number, licenceNumber(licence)]
	] as const;
	for (const [x, y, label, text] of placed) {
		writeLabel(pen, parts, label, x, y);
		const line = {
			x,
			y: y + ROWS.textUnder,
			size: ROWS.size,
			weight: WEIGHT.control,
			color: colors.ink
		};
		write(pen, font, text, line);
	}
	writeLabel(pen, parts, texts.drives, left, ROWS.third);
}

/** The chips of what the learner drives with, one after the other. */
function drawChips(pen: Pen, { font, colors }: CardParts): void {
	const { size, baseline: y } = CHIP;
	let x = COLUMNS.left;
	for (const { letter, word } of DRIVES_WITH) {
		setFont(pen, font, WEIGHT.strong, size);
		const letterWidth = pen.measureText(letter).width + 2 * CHIP.letterRoom;
		setFont(pen, font, WEIGHT.control, size);
		const wordWidth = CHIP.wordRoom + pen.measureText(word).width + CHIP.end;
		const { top, height, radius } = CHIP;
		fillRounded(pen, colors.chip, [x, top, letterWidth + wordWidth, height], radius);
		fillRounded(pen, colors.accent, [x, top, letterWidth, height], [radius, 0, 0, radius]);
		const line = { y, size, color: colors.ink };
		write(pen, font, letter, { ...line, x: x + CHIP.letterRoom, weight: WEIGHT.strong });
		const wordX = x + letterWidth + CHIP.wordRoom;
		write(pen, font, word, { ...line, x: wordX, weight: WEIGHT.control });
		x += letterWidth + wordWidth + CHIP.gap;
	}
}

/** The two lines for the machines, on their band. */
function drawMachineLines(pen: Pen, licence: Licence, { font, colors }: CardParts): void {
	pen.fillStyle = colors.band;
	pen.fillRect(0, CARD.height - MACHINE.height, CARD.width, MACHINE.height);
	setFont(pen, font, WEIGHT.control, MACHINE.size);
	pen.fillStyle = colors.ink;
	pen.textAlign = 'left';
	const [name, counts] = machineLines(licence);
	writeSpaced(pen, name, MACHINE.baselines[0]);
	writeSpaced(pen, counts, MACHINE.baselines[1]);
}

/**
 * Writes a line whose signs stand a little apart, sign by sign: the spacing of the letters of a
 * canvas is too recent for some browsers.
 */
function writeSpaced(pen: Pen, line: string, y: number): void {
	for (let index = 0; index < line.length; index += 1) {
		const before = pen.measureText(line.slice(0, index)).width;
		pen.fillText(line.charAt(index), MARGIN + before + index * MACHINE.tracking, y);
	}
}

/** The yellow ribbon of the levels completed, across the corner. */
function drawRibbon(pen: Pen, { completed }: CardTexts, { font, colors }: CardParts): void {
	pen.save();
	pen.translate(CARD.width - RIBBON.right, CARD.height - RIBBON.bottom);
	pen.rotate(-Math.PI / 4);
	pen.fillStyle = colors.accent;
	pen.fillRect(-RIBBON.length / 2, -RIBBON.width / 2, RIBBON.length, RIBBON.width);
	const weight = WEIGHT.strong;
	const size = fittingSize(pen, font, completed, { ...RIBBON, weight });
	// The baseline that centers its capitals and its figures in the ribbon.
	const y = size * 0.35;
	write(pen, font, completed, { x: 0, y, size, weight, color: colors.ink, align: 'center' });
	pen.restore();
}
