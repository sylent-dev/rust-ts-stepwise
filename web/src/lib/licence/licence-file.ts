// The file of the licence, which the learner downloads and prints (see Robot driving licence in
// specs.md): its sheet, drawn at 300 dots per inch, as a PDF of one page, made in the browser.

import { LANGUAGE, t } from '#lib/i18n.ts';
import type { CardParts } from './card-parts.ts';
import { cardTexts } from './card-texts.ts';
import type { Licence } from './licence.ts';
import { pdfOf } from './pdf.ts';
import { drawSheet, SHEET } from './sheet-drawing.ts';

/** How many dots an inch of paper takes, and how many units of the sheet. */
const DOTS_PER_INCH = 300;
const UNITS_PER_INCH = 96;

/** An A4 page in landscape, in points. */
const PAGE = { width: 841.89, height: 595.28 };

/** Makes the file of `licence`, in the language of the page. */
export async function licenceFile(licence: Licence, parts: CardParts): Promise<Blob> {
	const scale = DOTS_PER_INCH / UNITS_PER_INCH;
	const canvas = document.createElement('canvas');
	canvas.width = Math.floor(SHEET.width * scale);
	canvas.height = Math.floor(SHEET.height * scale);
	// Read once drawn: a canvas kept in the memory of the page gives its points faster.
	const pen = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
	if (!pen) throw new Error('licence: no canvas to draw the sheet on');
	const texts = cardTexts(licence);
	drawSheet(pen, scale, licence, texts, parts);
	const picture = pen.getImageData(0, 0, canvas.width, canvas.height);
	// Never the name of the learner, in the file as in its name: it may be shared.
	return pdfOf(picture, { ...PAGE, title: texts.title, language: LANGUAGE });
}

/** How long the browser may take to start a download, in milliseconds. */
const DOWNLOAD_START = 60_000;

/** Downloads the file of a licence, under its name in the language of the page. */
export function downloadLicence(file: Blob): void {
	const address = URL.createObjectURL(file);
	const link = document.createElement('a');
	link.href = address;
	link.download = t('licence-file');
	link.click();
	setTimeout(() => {
		URL.revokeObjectURL(address);
	}, DOWNLOAD_START);
}
