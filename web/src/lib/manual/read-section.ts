// The Markdown of a section of the manual, read into what the page draws (manual-section.ts). A
// file of `web/manual/<language>/` is written so (see Manual in docs/technical-choices.md):
//
// - its title first, `# Commands`, then its lead, a paragraph, if it has one;
// - a part under each heading `##`, its anchor from its words (`## Move` gives `#move`), or
//   written at its end, which a translation keeps, since an address is the same in every language
//   (`## Déplacer {#move}`);
// - in a part, an entry under each heading `###`: made of its names alone, each a word of code
//   (`` ### `front_is_clear()` `left_is_clear()` ``), its anchor from its first name; or of a few
//   words, a common error of *Errors*, its anchor written at their end (`` ### A missing `:`
//   {#missing-colon} ``), since its words would make a long one, which a translation changes;
// - paragraphs and lists, with words of code between backquotes, `**strong**`, `*stressed*`, and
//   links to a place of the manual, `[the colors](commands#colors)`, or `[red](#colors)` in the
//   same section;
// - tables, as GitHub writes them, a cell per column in each row: a truth table without alignment,
//   since the page centers its cells, the heading of a column that holds a result in bold,
//   `` | `a` | **`a and b`** | ``, the tables written one after the other side by side; a table to
//   look things up in, every column aligned left, `| :--- | :--- |`, across the width of the text,
//   the first cell of each row heading it; in a cell, `<br>` alone starts a new line, as GitHub
//   writes it (the common errors of a family, one under the other), between its pieces, never in
//   a link or a stress;
// - an example: a block of code `stepwise`, then its map, a block `map` that holds the fields of
//   the `[map]` of the sandbox, which the core reads; `stepwise endless` for an example that
//   never ends, on purpose, which ■ alone stops; `stepwise error` for one with an error, on
//   purpose, followed by its map when it stops on the error while running, without one when the
//   checks refuse it, since nothing moves;
// - right under the heading of an entry named by a few words, its drawing, which the margin shows
//   above its title: a block `drawing` that holds the name of one of drawings.ts, an element of
//   the map as a level file names it (`goal-item`), or `painted-passages`.
//
// Anything else (a picture, a quote, other HTML, a deeper heading) is refused with its line: the
// tests read every file, so that the manual never holds what the page can't draw. A table without
// its line `| --- |` under its headings is read as a paragraph: a line of a paragraph that starts
// with `|` is refused for it.

import type {
	Code,
	Heading,
	Nodes,
	Paragraph,
	PhrasingContent,
	Root,
	RootContent,
	Table as MarkdownTable,
	TableCell
} from 'mdast';
import {
	anchorOf,
	entryAnchors,
	nameAnchor,
	type Block,
	type Cell,
	type Column,
	type EntryHeading,
	type Example,
	type Inline,
	type LookupTable,
	type ManualSection,
	type TruthTable
} from './manual-section.ts';
import { plainText } from './text-pieces.ts';
import { isDrawingName, type DrawingName } from './drawings.ts';
import type { ManualPlace } from './manual-link.ts';

/** The language of a block of code that holds an example. */
const EXAMPLE = 'stepwise';

/** The word after the language of an example that never ends: `stepwise endless`. */
const ENDLESS = 'endless';

/** The word after the language of an example with an error: `stepwise error`. */
const ERROR = 'error';

/** The language of the block that holds the map of the example above it. */
const MAP = 'map';

/** The language of the block that holds the drawing of an entry, right under its heading. */
const DRAWING = 'drawing';

/** An anchor written at the end of the heading of a part: `## Déplacer {#move}`. */
const WRITTEN_ANCHOR = /\s*\{#([a-z0-9_-]+)\}$/;

/** What is written as an anchor at the end of a heading, well written or not: `{#Move}`. */
const ANCHOR_LIKE = /\{#[^}]*\}$/;

/** The HTML that a cell of a table may hold, alone: the end of a line. */
const LINE_BREAK = /^<br\s*\/?>$/;

/** Where the pieces of a sentence stand: a cell of a table may end a line, `<br>`. */
const CELL = { inCell: true } as const;

/** The error for something of the file that the manual can't read, at the line of `node`. */
type Fail = (node: Nodes | undefined, reason: string) => Error;

/** An entry as it is read: what it says grows as the file goes on. */
interface ReadEntry {
	anchor: string;
	heading: EntryHeading;
	blocks: Block[];
}

/** A part as it is read. */
interface ReadPart {
	anchor: string;
	title: Inline[];
	blocks: Block[];
	entries: ReadEntry[];
}

/** The parser of Markdown, which gives the tree of a text. */
export type ParseMarkdown = (markdown: string) => Root;

/**
 * The parser of Markdown, with its tables, read the first time the manual is: its packages, the
 * larger part of what reads the manual, stay out of the scripts of the level screen, which reads
 * the manual only once its drawer opens (an `import()` of a package, which the layout of the code
 * allows; see Manual in docs/technical-choices.md).
 */
export async function markdownParser(): Promise<ParseMarkdown> {
	const [{ fromMarkdown }, { gfmTableFromMarkdown }, { gfmTable }] = await Promise.all([
		import('mdast-util-from-markdown'),
		import('mdast-util-gfm-table'),
		import('micromark-extension-gfm-table')
	]);
	return (markdown) =>
		fromMarkdown(markdown, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
}

/**
 * Reads the Markdown of the section `name` with `parse`, the name that its links to a place of the
 * same section take. It throws an `Error` that names the file, the line and the reason, for what
 * it can't read.
 */
export function readSection(name: string, markdown: string, parse: ParseMarkdown): ManualSection {
	const fail: Fail = (node, reason) => {
		const line = node?.position?.start.line;
		const at = line === undefined ? '' : `, line ${line}`;
		return new Error(`manual: ${name}.md${at}: ${reason}`);
	};
	const [first, ...rest] = parse(markdown).children;
	if (first?.type !== 'heading' || first.depth !== 1) {
		throw fail(first, 'a section starts with its title, written `# Title`');
	}
	const title = plainText(phrasing(first.children, name, fail));
	const lead = rest[0]?.type === 'paragraph' ? paragraph(rest[0], name, fail) : [];
	const body = lead.length > 0 ? rest.slice(1) : rest;

	const blocks: Block[] = [];
	const parts: ReadPart[] = [];
	const anchors = new Set<string>();
	const claim = (node: Nodes, anchor: string) => {
		if (anchor === '' || anchors.has(anchor)) {
			throw fail(node, `the anchor \`${anchor}\` is empty, or given twice in the section`);
		}
		anchors.add(anchor);
	};

	/** The map of the example just read, which the loop skips. */
	let taken: RootContent | undefined;
	for (const [index, node] of body.entries()) {
		if (node === taken) continue;
		const part = parts.at(-1);
		/** Where what is read goes: the last entry, else the last part, else the section. */
		const here = part?.entries.at(-1)?.blocks ?? part?.blocks ?? blocks;
		if (node.type === 'heading' && node.depth === 2) {
			const { anchor, title } = partHeading(node, name, fail);
			claim(node, anchor);
			parts.push({ anchor, title, blocks: [], entries: [] });
		} else if (node.type === 'heading' && node.depth === 3) {
			if (!part) throw fail(node, 'an entry `###` stands in a part, under a heading `##`');
			const { anchor, heading } = entryHeading(node, name, fail);
			for (const one of entryAnchors({ anchor, heading })) claim(node, one);
			part.entries.push({ anchor, heading, blocks: [] });
		} else if (node.type === 'heading') {
			throw fail(node, 'a section has one title `#`, parts `##` and entries `###`');
		} else if (node.type === 'code' && node.lang === DRAWING) {
			const entry = part?.entries.at(-1);
			const heading = body[index - 1];
			if (!entry || heading?.type !== 'heading' || heading.depth !== 3) {
				throw fail(
					node,
					`a block \`${DRAWING}\` stands right under the heading \`###\` of its entry`
				);
			}
			if (entry.heading.kind !== 'title') {
				throw fail(
					node,
					`a block \`${DRAWING}\` draws an entry named by a few words, not by its names`
				);
			}
			entry.heading = { ...entry.heading, drawing: drawingName(node, fail) };
		} else if (node.type === 'code') {
			// Its map comes right after it, which the loop then skips.
			const read = example(node, body[index + 1], fail);
			taken = read.map;
			here.push({ kind: 'example', example: read.example });
		} else if (node.type === 'table' && isLookup(node, fail)) {
			here.push({ kind: 'lookup', table: lookupTable(node, name, fail) });
		} else if (node.type === 'table') {
			// A truth table right after another one joins it, side by side.
			const read = truthTable(node, name, fail);
			const last = here.at(-1);
			if (last?.kind === 'tables') here.splice(-1, 1, { ...last, tables: [...last.tables, read] });
			else here.push({ kind: 'tables', tables: [read] });
		} else {
			here.push(block(node, name, fail));
		}
	}

	return { title, lead, blocks, parts };
}

/** The title of a part and its anchor, written at the end of its heading or from its words. */
function partHeading(node: Heading, name: string, fail: Fail): Pick<ReadPart, 'anchor' | 'title'> {
	const { title, anchor } = titled(node, name, fail);
	return { anchor: anchor ?? anchorOf(plainText(title)), title };
}

/**
 * The heading of an entry and its anchors: its names, when it holds words of code alone, each
 * between backquotes, its anchor from the first one; its title otherwise, its anchor written at
 * its end.
 */
function entryHeading(
	node: Heading,
	name: string,
	fail: Fail
): Pick<ReadEntry, 'anchor' | 'heading'> {
	const names = entryNames(node);
	if (names) {
		const [anchor = '', ...aliases] = names.map(nameAnchor);
		return { anchor, heading: { kind: 'names', names, aliases } };
	}
	const { title, anchor } = titled(node, name, fail);
	if (anchor === undefined) {
		throw fail(
			node,
			'an entry named by a few words writes its anchor at their end: `{#missing-colon}`'
		);
	}
	return { anchor, heading: { kind: 'title', title } };
}

/**
 * The words of a heading, and the anchor written at their end, `{#move}`, if any. A heading made
 * of its anchor alone has no title.
 */
function titled(node: Heading, name: string, fail: Fail): { title: Inline[]; anchor?: string } {
	const title = phrasing(node.children, name, fail);
	const last = title.at(-1);
	if (last?.kind !== 'text') return { title };
	const written = WRITTEN_ANCHOR.exec(last.text);
	if (!written) {
		if (ANCHOR_LIKE.test(last.text)) {
			throw fail(node, 'an anchor is written `{#move}`: lowercase letters, digits, `-` and `_`');
		}
		return { title };
	}
	const [, anchor = ''] = written;
	const words = last.text.slice(0, written.index);
	const kept = [...title.slice(0, -1), ...(words === '' ? [] : [{ ...last, text: words }])];
	if (kept.length === 0) throw fail(node, `the heading \`${anchor}\` has no title`);
	return { title: kept, anchor };
}

/**
 * The names of an entry, the words of code of its heading, when it holds nothing else but spaces;
 * nothing for a heading of words.
 */
function entryNames(node: Heading): string[] | undefined {
	const names: string[] = [];
	for (const child of node.children) {
		if (child.type === 'inlineCode') names.push(child.value);
		else if (child.type !== 'text' || child.value.trim() !== '') return undefined;
	}
	return names.length > 0 ? names : undefined;
}

/**
 * An example: its code, and its map right under it, `next`; the block of its map, if it has one,
 * which the section then skips.
 */
function example(
	code: Code,
	next: RootContent | undefined,
	fail: Fail
): { example: Example; map?: Code } {
	if (code.lang !== EXAMPLE) {
		throw fail(
			code,
			`a block of code is an example \`${EXAMPLE}\`, followed by its map, or the drawing of an entry, \`${DRAWING}\``
		);
	}
	if (code.meta != null && code.meta !== ENDLESS && code.meta !== ERROR) {
		throw fail(
			code,
			`an example is \`${EXAMPLE}\`, \`${EXAMPLE} ${ENDLESS}\` when it never ends, or \`${EXAMPLE} ${ERROR}\` when it has an error`
		);
	}
	const map = next?.type === 'code' && next.lang === MAP ? next : undefined;
	if (!map) {
		// Without a map, an example with an error is one that the checks refuse.
		if (code.meta === ERROR) return { example: { end: 'refused', code: code.value } };
		throw fail(next ?? code, `an example is followed by its map, a block \`${MAP}\``);
	}
	if (map.meta != null) throw fail(map, `a map is a block \`${MAP}\`, without a word after it`);
	const end = code.meta === ENDLESS ? 'endless' : code.meta === ERROR ? 'fails' : 'ends';
	return { example: { end, code: code.value, map: map.value }, map };
}

/** The name of the drawing that a block `drawing` holds, alone on its line. */
function drawingName(node: Code, fail: Fail): DrawingName {
	if (node.meta != null) {
		throw fail(node, `a drawing is a block \`${DRAWING}\`, without a word after it`);
	}
	if (!isDrawingName(node.value)) {
		throw fail(node, `no drawing is named \`${node.value}\`: see drawings.ts`);
	}
	return node.value;
}

/** A paragraph or a list. */
function block(node: RootContent, name: string, fail: Fail): Block {
	if (node.type === 'paragraph') {
		return { kind: 'paragraph', inlines: paragraph(node, name, fail) };
	}
	if (node.type === 'list') {
		const items = node.children.map((item) => {
			const [only, ...more] = item.children;
			if (only?.type !== 'paragraph' || more.length > 0) {
				throw fail(item, 'an item of a list is one paragraph');
			}
			return paragraph(only, name, fail);
		});
		return { kind: 'list', ordered: node.ordered === true, items };
	}
	throw fail(node, `the manual reads no ${node.type}`);
}

/**
 * Whether a table is one to look things up in, every column aligned left; a truth table has no
 * alignment, and any other is refused.
 */
function isLookup(node: MarkdownTable, fail: Fail): boolean {
	const align = node.align ?? [];
	if (align.length > 0 && align.every((side) => side === 'left')) return true;
	if (align.some((side) => side !== null)) {
		throw fail(
			node,
			'a table is aligned left on every column, `:---`, to look things up in, or not at all, as a truth table'
		);
	}
	return false;
}

/**
 * A table, in the order of its file: its first row, the headings of its columns, each read by
 * `heading`, then its other rows, a cell per column.
 */
function tableOf<Heading>(
	node: MarkdownTable,
	heading: (cell: TableCell) => Heading,
	name: string,
	fail: Fail
): { columns: Heading[]; rows: Cell[][] } {
	const [head, ...rows] = node.children;
	const columns = (head?.children ?? []).map(heading);
	return {
		columns,
		rows: rows.map((row) => {
			if (row.children.length !== columns.length) {
				throw fail(row, `a row of this table has ${String(columns.length)} cells, one per column`);
			}
			return row.children.map((cell) => phrasing(cell.children, name, fail, CELL));
		})
	};
}

/** A truth table: a heading in bold for a column that holds a result. */
function truthTable(node: MarkdownTable, name: string, fail: Fail): TruthTable {
	return tableOf(node, (cell) => column(cell, name, fail), name, fail);
}

/** A table to look things up in: its headings as they are written. */
function lookupTable(node: MarkdownTable, name: string, fail: Fail): LookupTable {
	return tableOf(node, (cell) => phrasing(cell.children, name, fail, CELL), name, fail);
}

/**
 * A column of a table, from its heading, written in bold, `` **`a and b`** ``, when it holds a
 * result.
 */
function column(cell: TableCell, name: string, fail: Fail): Column {
	const [only, ...more] = cell.children;
	if (only?.type === 'strong' && more.length === 0) {
		return { title: phrasing(only.children, name, fail), result: true };
	}
	return { title: phrasing(cell.children, name, fail), result: false };
}

/** The pieces of a paragraph: a table without its line `| --- |`, read as one, is refused. */
function paragraph(node: Paragraph, name: string, fail: Fail): Inline[] {
	const table = node.children.some((child) => child.type === 'text' && /^\|/m.test(child.value));
	if (table) {
		throw fail(node, 'a table has its line `| --- |` under its headings, as GitHub writes it');
	}
	return phrasing(node.children, name, fail);
}

/** The pieces of a sentence. */
function phrasing(
	nodes: readonly PhrasingContent[],
	name: string,
	fail: Fail,
	{ inCell } = { inCell: false }
): Inline[] {
	return nodes.map((node): Inline => {
		switch (node.type) {
			case 'html':
				if (inCell && LINE_BREAK.test(node.value)) return { kind: 'break' };
				throw fail(node, 'the manual reads no HTML in a sentence, but `<br>` in a cell of a table');
			case 'text':
				return { kind: 'text', text: node.value };
			case 'inlineCode':
				return { kind: 'code', text: node.value };
			case 'strong':
				return { kind: 'strong', children: phrasing(node.children, name, fail) };
			case 'emphasis':
				return { kind: 'emphasis', children: phrasing(node.children, name, fail) };
			case 'link': {
				const to = place(node.url, name);
				if (!to) throw fail(node, `the link \`${node.url}\` leads to no place of the manual`);
				return { kind: 'link', to, children: phrasing(node.children, name, fail) };
			}
			// A picture, a line broken by two spaces or a `\`, a reference: the page draws none of
			// them.
			default:
				throw fail(node, `the manual reads no ${node.type} in a sentence`);
		}
	});
}

/**
 * The place that a link leads to: `commands`, `commands#colors`, or `#colors` in the same
 * section; nothing for another address. The tests check that the section and the anchor exist.
 */
function place(url: string, section: string): ManualPlace | undefined {
	const match = /^([a-z0-9-]*)(?:#([a-z0-9_-]+))?$/.exec(url);
	if (!match) return undefined;
	const [, name = '', anchor] = match;
	if (name === '' && anchor === undefined) return undefined;
	const to = name === '' ? section : name;
	return anchor === undefined ? { section: to } : { section: to, anchor };
}
