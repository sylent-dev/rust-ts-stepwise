// A PDF of one page that a picture fills, written without a library (see Robot driving licence in
// docs/technical-choices.md): the licence is a picture, so the file needs five objects and the
// table of their places, in the format of PDF 1.4, which every reader opens.

/** A picture, as a canvas gives its points: four numbers each, the last one left out. */
export type Picture = Pick<ImageData, 'width' | 'height' | 'data'>;

/** What the file says around its picture. */
export interface PdfPage {
	/** The size of the page, in points, 72 per inch. */
	readonly width: number;
	readonly height: number;
	/** Its title, which a reader shows, and the tag of its language (`fr`). */
	readonly title: string;
	readonly language: string;
}

/** Writes the file of a page that `picture` fills. */
export async function pdfOf(picture: Picture, page: PdfPage): Promise<Blob> {
	const packed = await compressed(colorsOf(picture));
	const { width, height } = page;
	// The picture is a square of one unit, which the matrix gives the size of the page.
	const content = `q ${width} 0 0 ${height} 0 0 cm /Picture Do Q`;
	const pictureFields = [
		`/Type /XObject /Subtype /Image /Width ${picture.width} /Height ${picture.height}`,
		'/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode'
	].join(' ');
	return fileOf([
		[`<< /Type /Catalog /Pages 2 0 R /Lang (${page.language}) >>`],
		['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
		[
			`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}]`,
			' /Resources << /XObject << /Picture 5 0 R >> >> /Contents 4 0 R >>'
		],
		[`<< /Length ${content.length} >>\nstream\n${content}\nendstream`],
		[`<< ${pictureFields} /Length ${packed.length} >>\nstream\n`, packed, '\nendstream'],
		[`<< /Title <${hexText(page.title)}> >>`]
	]);
}

/** The red, the green and the blue of each point, without the opacity, which a paper doesn't have. */
function colorsOf({ data }: Picture): Uint8Array<ArrayBuffer> {
	const colors = new Uint8Array((data.length / 4) * 3);
	let to = 0;
	for (let from = 0; from < data.length; from += 1) {
		if (from % 4 === 3) continue;
		colors[to] = data[from] ?? 0;
		to += 1;
	}
	return colors;
}

/** Bytes compressed by the browser, in the format that PDF calls `FlateDecode`. */
async function compressed(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
	const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** A text of any language as PDF writes it: in UTF-16, each byte in hexadecimal. */
function hexText(text: string): string {
	const units = Array.from({ length: text.length }, (_, index) => text.charCodeAt(index));
	return [0xfeff, ...units].map((unit) => unit.toString(16).padStart(4, '0')).join('');
}

/** A comment of bytes over 127, right after the first line: no tool then takes the file for a text. */
const BINARY = new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]);

/** A piece of the file: a text of the 128 first characters, or bytes. */
type Piece = string | Uint8Array<ArrayBuffer>;

/**
 * The file of some objects, numbered from 1 in their order, the first one its catalog and the last
 * one what it says of itself, then the table of the places where each starts, in bytes.
 */
function fileOf(objects: readonly (readonly Piece[])[]): Blob {
	const pieces: Piece[] = ['%PDF-1.4\n', BINARY];
	const starts: number[] = [];
	const size = () => pieces.reduce((total, piece) => total + piece.length, 0);
	for (const [index, object] of objects.entries()) {
		starts.push(size());
		pieces.push(`${index + 1} 0 obj\n`, ...object, '\nendobj\n');
	}
	const table = size();
	const rows = starts.map((start) => `${String(start).padStart(10, '0')} 00000 n \n`);
	const count = objects.length + 1;
	pieces.push(
		`xref\n0 ${count}\n0000000000 65535 f \n${rows.join('')}`,
		`trailer\n<< /Size ${count} /Root 1 0 R /Info ${objects.length} 0 R >>\n`,
		`startxref\n${table}\n%%EOF\n`
	);
	return new Blob(pieces, { type: 'application/pdf' });
}
