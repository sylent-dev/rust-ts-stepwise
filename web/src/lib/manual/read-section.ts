// The Markdown of a section of the manual, read into what the page draws (manual-section.ts). A
// file of `web/manual/en/` is written so (see Manual in docs/technical-choices.md):
//
// - its title first, `# Commands`, then its lead, a paragraph, if it has one;
// - a part under each heading `##`, its anchor from its words (`## Move` gives `#move`);
// - in a part, an entry under each heading `###` made of its names alone, each a word of code
//   (`` ### `front_is_clear()` `left_is_clear()` ``), its anchor from its first name;
// - paragraphs and lists, with words of code between backquotes, `**strong**`, `*stressed*`, and
//   links to a place of the manual, `[the colors](commands#colors)`, or `[red](#colors)` in the
//   same section;
// - an example: a block of code `stepwise`, then its map, a block `map` that holds the fields of
//   the `[map]` of the sandbox, which the core reads.
//
// Anything else (a table, a picture, a quote, HTML, a deeper heading) is refused with its line:
// the tests read every file, so that the manual never holds what the page can't draw.

import type { Code, Heading, Nodes, PhrasingContent, RootContent } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import {
	anchorOf,
	nameAnchor,
	plainText,
	type Block,
	type Example,
	type Inline,
	type ManualPlace,
	type ManualSection
} from './manual-section.ts';

/** The language of a block of code that holds an example. */
const EXAMPLE = 'stepwise';

/** The language of the block that holds the map of the example above it. */
const MAP = 'map';

/** The error for something of the file that the manual can't read, at the line of `node`. */
type Fail = (node: Nodes | undefined, reason: string) => Error;

/** An entry as it is read: what it says grows as the file goes on. */
interface ReadEntry {
	anchor: string;
	names: string[];
	aliases: string[];
	blocks: Block[];
}

/** A part as it is read. */
interface ReadPart {
	anchor: string;
	title: Inline[];
	blocks: Block[];
	entries: ReadEntry[];
}

/**
 * Reads the Markdown of the section `name`, which its links to the same section name. It throws an
 * `Error` that names the file, the line and the reason, for what it can't read.
 */
export function readSection(name: string, markdown: string): ManualSection {
	const fail: Fail = (node, reason) => {
		const line = node?.position?.start.line;
		const at = line === undefined ? '' : `, line ${line}`;
		return new Error(`manual: ${name}.md${at}: ${reason}`);
	};
	const [first, ...rest] = fromMarkdown(markdown).children;
	if (first?.type !== 'heading' || first.depth !== 1) {
		throw fail(first, 'a section starts with its title, written `# Title`');
	}
	const title = plainText(phrasing(first.children, name, fail));
	const lead = rest[0]?.type === 'paragraph' ? phrasing(rest[0].children, name, fail) : [];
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

	for (let index = 0; index < body.length; index += 1) {
		const node = body[index];
		if (node === undefined) continue;
		const part = parts.at(-1);
		/** Where what is read goes: the last entry, else the last part, else the section. */
		const here = part?.entries.at(-1)?.blocks ?? part?.blocks ?? blocks;
		if (node.type === 'heading' && node.depth === 2) {
			const heading = phrasing(node.children, name, fail);
			const anchor = anchorOf(plainText(heading));
			claim(node, anchor);
			parts.push({ anchor, title: heading, blocks: [], entries: [] });
		} else if (node.type === 'heading' && node.depth === 3) {
			if (!part) throw fail(node, 'an entry `###` stands in a part, under a heading `##`');
			const names = entryNames(node, fail);
			const [anchor = '', ...aliases] = names.map(nameAnchor);
			for (const one of [anchor, ...aliases]) claim(node, one);
			part.entries.push({ anchor, names, aliases, blocks: [] });
		} else if (node.type === 'heading') {
			throw fail(node, 'a section has one title `#`, parts `##` and entries `###`');
		} else if (node.type === 'code') {
			here.push({ kind: 'example', example: example(node, body[index + 1], fail) });
			index += 1;
		} else {
			here.push(block(node, name, fail));
		}
	}

	return { title, lead, blocks, parts };
}

/** The names of an entry: the words of code of its heading, nothing else but spaces. */
function entryNames(node: Heading, fail: Fail): string[] {
	const names: string[] = [];
	for (const child of node.children) {
		if (child.type === 'inlineCode') names.push(child.value);
		else if (child.type !== 'text' || child.value.trim() !== '') {
			throw fail(node, 'the heading of an entry holds its names alone, each between backquotes');
		}
	}
	if (names.length === 0) throw fail(node, 'an entry has at least one name');
	return names;
}

/** An example: its code, and its map right under it. */
function example(code: Code, map: RootContent | undefined, fail: Fail): Example {
	if (code.lang !== EXAMPLE) {
		throw fail(code, `a block of code is an example \`${EXAMPLE}\`, followed by its map`);
	}
	if (map?.type !== 'code' || map.lang !== MAP) {
		throw fail(map ?? code, `an example is followed by its map, a block \`${MAP}\``);
	}
	return { code: code.value, map: map.value };
}

/** A paragraph or a list. */
function block(node: RootContent, name: string, fail: Fail): Block {
	if (node.type === 'paragraph') {
		return { kind: 'paragraph', inlines: phrasing(node.children, name, fail) };
	}
	if (node.type === 'list') {
		const items = node.children.map((item) => {
			const [only, ...more] = item.children;
			if (only?.type !== 'paragraph' || more.length > 0) {
				throw fail(item, 'an item of a list is one paragraph');
			}
			return phrasing(only.children, name, fail);
		});
		return { kind: 'list', ordered: node.ordered === true, items };
	}
	throw fail(node, `the manual reads no ${node.type}`);
}

/** The pieces of a sentence. */
function phrasing(nodes: readonly PhrasingContent[], name: string, fail: Fail): Inline[] {
	return nodes.map((node): Inline => {
		switch (node.type) {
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
			// A picture, a line break, HTML, a reference: the page draws none of them.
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
