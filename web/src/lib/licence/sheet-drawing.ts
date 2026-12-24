// The sheet of the licence, an A4 page in landscape (see Robot driving licence in specs.md): the
// card in the middle of the floor of the game, crossed by a stroke of yellow paint, and a line under
// it. The reference is the section *Robot driving licence* of docs/mockups/interface.html, whose
// measures these are, in the units of the sheet.

import { CARD, drawCard, type Pen, write } from './card-drawing.ts';
import type { CardParts } from './card-parts.ts';
import type { CardTexts } from './card-texts.ts';
import type { Licence } from './licence.ts';

/** The sheet, an A4 page of 96 units per inch. */
export const SHEET = { width: 1123, height: 794 };

/** The top of the card, in the middle of the width, and the shadow that it casts. */
const CARD_TOP = 62;
const CARD_SHADOW = { below: 10, blur: 34 };

/** The cells of the floor: six in the height, one of them starting at `left`. */
const CELL = SHEET.height / 6;
const FLOOR_LEFT = 32;

/** How much the ink of the world shows on the floor: its checkerboard, its tiles and its cells. */
const FLOOR_SHADES = { darker: 0.035, tiles: 0.09, cells: 0.2 };

/** The tiles along a cell, as the floor of the map has. */
const TILES = 4;

/** The stroke of paint, across the whole sheet: its middle and its width. */
const PAINT = { middle: 350, width: 112 };

/** The line under the card, in the middle of the width. */
const SMALL_PRINT = { baseline: 724, size: 22, weight: 500 };

/** Draws the sheet of `licence`, its top left corner at the origin of the pen, `scale` times larger. */
export function drawSheet(
	pen: Pen,
	scale: number,
	licence: Licence,
	texts: CardTexts,
	parts: CardParts
): void {
	const { colors } = parts;
	pen.save();
	pen.scale(scale, scale);
	drawFloor(pen, parts);
	pen.fillStyle = colors.paint;
	pen.fillRect(0, PAINT.middle - PAINT.width / 2, SHEET.width, PAINT.width);
	pen.save();
	pen.translate((SHEET.width - CARD.width) / 2, CARD_TOP);
	drawShadow(pen, scale, parts);
	drawCard(pen, licence, texts, parts);
	pen.restore();
	drawSmallPrint(pen, texts, parts);
	pen.restore();
}

/** The floor of the game: one cell in two a little darker, each cut in small tiles. */
function drawFloor(pen: Pen, { colors }: CardParts): void {
	const { width, height } = SHEET;
	pen.save();
	pen.fillStyle = colors.floor;
	pen.fillRect(0, 0, width, height);
	pen.fillStyle = colors.ink;
	pen.strokeStyle = colors.ink;
	const columns = Math.ceil(width / CELL) + 1;
	const rows = Math.ceil(height / CELL);
	const left = FLOOR_LEFT - CELL;
	pen.globalAlpha = FLOOR_SHADES.darker;
	for (let row = 0; row < rows; row += 1) {
		for (let column = 0; column < columns; column += 1) {
			if ((row + column) % 2 === 1) {
				pen.fillRect(left + column * CELL, row * CELL, CELL, CELL);
			}
		}
	}
	const tile = CELL / TILES;
	for (let line = 0; line <= columns * TILES; line += 1) {
		drawFloorLine(pen, line, [left + line * tile, 0], [left + line * tile, height]);
	}
	for (let line = 0; line <= rows * TILES; line += 1) {
		drawFloorLine(pen, line, [0, line * tile], [width, line * tile]);
	}
	pen.restore();
}

/** A line of the floor, stronger between two cells than between two tiles. */
function drawFloorLine(
	pen: Pen,
	line: number,
	from: readonly [number, number],
	to: readonly [number, number]
): void {
	const isBetweenCells = line % TILES === 0;
	pen.globalAlpha = isBetweenCells ? FLOOR_SHADES.cells : FLOOR_SHADES.tiles;
	pen.lineWidth = isBetweenCells ? 2 : 1;
	pen.beginPath();
	pen.moveTo(...from);
	pen.lineTo(...to);
	pen.stroke();
}

/** The shadow of the card, whose blur and distance a canvas counts in its own pixels. */
function drawShadow(pen: Pen, scale: number, { colors }: CardParts): void {
	pen.save();
	pen.shadowColor = colors.shadow;
	pen.shadowBlur = CARD_SHADOW.blur * scale;
	pen.shadowOffsetY = CARD_SHADOW.below * scale;
	pen.fillStyle = colors.card;
	pen.beginPath();
	pen.roundRect(0, 0, CARD.width, CARD.height, CARD.radius);
	pen.fill();
	pen.restore();
}

function drawSmallPrint(pen: Pen, { smallPrint }: CardTexts, { font, colors }: CardParts): void {
	const { baseline, size, weight } = SMALL_PRINT;
	pen.font = `${weight} ${size}px ${font}`;
	const x = (SHEET.width - pen.measureText(smallPrint).width) / 2;
	write(pen, font, smallPrint, { x, y: baseline, size, weight, color: colors.ink });
}
