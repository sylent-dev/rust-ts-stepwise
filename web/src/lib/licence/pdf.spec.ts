import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { pdfOf } from './pdf.ts';

/** A picture of two points, one red and one half transparent. */
const PICTURE = {
	width: 2,
	height: 1,
	data: new Uint8ClampedArray([255, 0, 0, 255, 1, 2, 3, 128])
};

const PAGE = { width: 841.89, height: 595.28, title: 'Permis · Zoé', language: 'fr' };

/** The file, each byte as the character of its number, so that a place in it is one in the text. */
async function fileText(): Promise<string> {
	const file = await pdfOf(PICTURE, PAGE);
	return Buffer.from(await file.arrayBuffer()).toString('latin1');
}

/** The object numbered `number`, found by its place in the table at the end of the file. */
function objectOf(text: string, number: number): string {
	const table = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(text)?.[1]);
	expect(text.slice(table, table + 5)).toBe('xref\n');
	// Two lines, then a row of 20 bytes per object, the first one free.
	const rows = text.indexOf('0000000000 65535 f', table);
	const start = Number(text.slice(rows + 20 * number, rows + 20 * number + 10));
	expect(text.slice(start)).toMatch(new RegExp(`^${number} 0 obj\n`));
	return text.slice(start, text.indexOf('\nendobj\n', start));
}

/** What the stream of an object holds, by the length that it says. */
function streamOf(object: string): Buffer {
	const length = Number(/\/Length (\d+)/.exec(object)?.[1]);
	const start = object.indexOf('stream\n') + 'stream\n'.length;
	expect(object.slice(start + length)).toBe('\nendstream');
	return Buffer.from(object.slice(start, start + length), 'latin1');
}

describe('a PDF of a picture', () => {
	it('says what it is, and where each of its objects starts', async () => {
		const text = await fileText();
		expect(text).toMatch(/^%PDF-1\.4\n%[\x80-\xff]{4}\n/);
		expect(objectOf(text, 1)).toContain('/Type /Catalog /Pages 2 0 R /Lang (fr)');
		expect(text).toContain('trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>');
	});

	it('has one page of its size, which the picture fills', async () => {
		const text = await fileText();
		expect(objectOf(text, 2)).toContain('/Kids [3 0 R] /Count 1');
		expect(objectOf(text, 3)).toContain('/MediaBox [0 0 841.89 595.28]');
		expect(streamOf(objectOf(text, 4)).toString()).toBe('q 841.89 0 0 595.28 0 0 cm /Picture Do Q');
	});

	it('holds the colors of the picture, without their opacity', async () => {
		const picture = objectOf(await fileText(), 5);
		expect(picture).toContain('/Width 2 /Height 1 /ColorSpace /DeviceRGB /BitsPerComponent 8');
		expect([...inflateSync(streamOf(picture))]).toEqual([255, 0, 0, 1, 2, 3]);
	});

	it('writes its title with its accents', async () => {
		const title = /\/Title <([0-9a-f]+)>/.exec(objectOf(await fileText(), 6))?.[1] ?? '';
		const bytes = Buffer.from(title, 'hex').swap16();
		expect(bytes.toString('utf16le')).toBe('\ufeffPermis · Zoé');
	});
});
