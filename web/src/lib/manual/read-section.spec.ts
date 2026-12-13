import { beforeAll, describe, expect, it } from 'vitest';
import { anchorOf, anchorsOf, nameAnchor, truthValue } from './manual-section.ts';
import { markdownParser, type ParseMarkdown, readSection } from './read-section.ts';

let parse: ParseMarkdown;

beforeAll(async () => {
	parse = await markdownParser();
});

/** Reads the Markdown of the section `name`, as the manual does. */
function read(name: string, markdown: string) {
	return readSection(name, markdown, parse);
}

/** A map of one cell, as an example writes it. */
const MAP = 'terrain = \'.\'\nrobot = { at = [0, 0], facing = "east" }';

/** An example of `code`, with its map. */
function example(code: string): string {
	return `\`\`\`stepwise\n${code}\n\`\`\`\n\n\`\`\`map\n${MAP}\n\`\`\``;
}

describe('the anchors of the manual', () => {
	it('join the words of a heading in lowercase, a word of code kept as it is', () => {
		expect(anchorOf('One instruction per line')).toBe('one-instruction-per-line');
		expect(anchorOf('else if')).toBe('else-if');
		expect(anchorOf('and, or, not')).toBe('and-or-not');
		expect(anchorOf('turn_left()')).toBe('turn_left');
	});

	it('name an entry by its name without its parentheses', () => {
		expect(nameAnchor('forward()')).toBe('forward');
		expect(nameAnchor('start_painting(color)')).toBe('start_painting');
		expect(nameAnchor('print(value, …)')).toBe('print');
		expect(nameAnchor('red')).toBe('red');
	});
});

describe('the value of a cell of a table', () => {
	it('is true or false, written alone as a word of code', () => {
		expect(truthValue([{ kind: 'code', text: 'true' }])).toBe(true);
		expect(truthValue([{ kind: 'code', text: 'false' }])).toBe(false);
	});

	it('is nothing for another word, a text, or more than one piece', () => {
		expect(truthValue([{ kind: 'code', text: 'a' }])).toBeUndefined();
		expect(truthValue([{ kind: 'text', text: 'true' }])).toBeUndefined();
		expect(truthValue([])).toBeUndefined();
		expect(
			truthValue([
				{ kind: 'code', text: 'true' },
				{ kind: 'text', text: '!' }
			])
		).toBeUndefined();
	});
});

describe('a section read from its Markdown', () => {
	it('has its title, its lead, its parts and their entries', () => {
		const section = read(
			'commands',
			[
				'# Commands',
				'What they do: `forward()`.',
				'## Move',
				'They move the robot.',
				'### `forward()`',
				'Moves the robot.',
				example('forward()'),
				'### `front_is_clear()` `left_is_clear()`',
				'**True** when *clear*.',
				'## Colors'
			].join('\n\n')
		);
		expect(section.title).toBe('Commands');
		expect(section.lead).toStrictEqual([
			{ kind: 'text', text: 'What they do: ' },
			{ kind: 'code', text: 'forward()' },
			{ kind: 'text', text: '.' }
		]);
		expect(section.blocks).toStrictEqual([]);
		const [move, colors] = section.parts;
		expect(move?.anchor).toBe('move');
		expect(move?.title).toStrictEqual([{ kind: 'text', text: 'Move' }]);
		expect(move?.blocks).toStrictEqual([
			{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'They move the robot.' }] }
		]);
		expect(move?.entries).toStrictEqual([
			{
				anchor: 'forward',
				heading: { kind: 'names', names: ['forward()'], aliases: [] },
				blocks: [
					{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'Moves the robot.' }] },
					{ kind: 'example', example: { end: 'ends', code: 'forward()', map: MAP } }
				]
			},
			{
				anchor: 'front_is_clear',
				heading: {
					kind: 'names',
					names: ['front_is_clear()', 'left_is_clear()'],
					aliases: ['left_is_clear']
				},
				blocks: [
					{
						kind: 'paragraph',
						inlines: [
							{ kind: 'strong', children: [{ kind: 'text', text: 'True' }] },
							{ kind: 'text', text: ' when ' },
							{ kind: 'emphasis', children: [{ kind: 'text', text: 'clear' }] },
							{ kind: 'text', text: '.' }
						]
					}
				]
			}
		]);
		expect(colors?.anchor).toBe('colors');
		expect(anchorsOf(section)).toStrictEqual([
			'move',
			'forward',
			'front_is_clear',
			'left_is_clear',
			'colors'
		]);
	});

	it('keeps what stands before its first part, and has no lead when a heading follows its title', () => {
		const section = read('first', `# First\n\n## Lines\n\nOne per line.`);
		expect(section.lead).toStrictEqual([]);
		expect(section.parts[0]?.blocks).toHaveLength(1);
		const before = read('first', `# First\n\nThe lead.\n\nBefore.\n\n${example('forward()')}`);
		expect(before.blocks.map((block) => block.kind)).toStrictEqual(['paragraph', 'example']);
	});

	it('reads an example that never ends, on purpose', () => {
		const section = read(
			'loops',
			`# Loops\n\n\`\`\`stepwise endless\nwhile true:\n    turn_left()\n\`\`\`\n\n\`\`\`map\n${MAP}\n\`\`\``
		);
		expect(section.blocks).toStrictEqual([
			{
				kind: 'example',
				example: { end: 'endless', code: 'while true:\n    turn_left()', map: MAP }
			}
		]);
	});

	it('reads an example with an error, on purpose: one that stops on it with its map, one that the checks refuse without one', () => {
		const section = read(
			'errors',
			`# Errors\n\n\`\`\`stepwise error\nrepeat 4:\n    forward()\n\`\`\`\n\n\`\`\`map\n${MAP}\n\`\`\`\n\n\`\`\`stepwise error\nfoward()\n\`\`\`\n\nThe fix.`
		);
		expect(section.blocks).toStrictEqual([
			{ kind: 'example', example: { end: 'fails', code: 'repeat 4:\n    forward()', map: MAP } },
			{ kind: 'example', example: { end: 'refused', code: 'foward()' } },
			{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'The fix.' }] }
		]);
	});

	it('reads the lists, each item one paragraph', () => {
		const section = read('first', '# First\n\nThe lead.\n\n- one\n- `two`\n\n1. first');
		expect(section.blocks).toStrictEqual([
			{
				kind: 'list',
				ordered: false,
				items: [[{ kind: 'text', text: 'one' }], [{ kind: 'code', text: 'two' }]]
			},
			{ kind: 'list', ordered: true, items: [[{ kind: 'text', text: 'first' }]] }
		]);
	});

	it('reads the links to a place of the manual, in another section or in its own', () => {
		const section = read(
			'first',
			'# First\n\n[All](commands), [red](commands#colors) and [here](#lines).'
		);
		const links = section.lead.flatMap((inline) => (inline.kind === 'link' ? [inline.to] : []));
		expect(links).toStrictEqual([
			{ section: 'commands' },
			{ section: 'commands', anchor: 'colors' },
			{ section: 'first', anchor: 'lines' }
		]);
	});

	it('takes the anchor of a part written at the end of its heading, as a translation keeps it', () => {
		const section = read(
			'commands',
			'# Commandes\n\n## Déplacer {#move}\n\n## Les `couleurs`   {#colors}\n\n## Écrire'
		);
		expect(section.parts.map(({ anchor, title }) => [anchor, title])).toStrictEqual([
			['move', [{ kind: 'text', text: 'Déplacer' }]],
			[
				'colors',
				[
					{ kind: 'text', text: 'Les ' },
					{ kind: 'code', text: 'couleurs' }
				]
			],
			// Without it, the words of a translation give an anchor of their own.
			['crire', [{ kind: 'text', text: 'Écrire' }]]
		]);
	});

	it('reads an entry named by a few words, its anchor written at their end', () => {
		const section = read(
			'errors',
			'# Errors\n\n## `SyntaxError`\n\n### A missing `:` {#missing-colon}\n\nA block.'
		);
		const [syntax] = section.parts;
		expect(syntax?.anchor).toBe('syntaxerror');
		expect(syntax?.entries).toStrictEqual([
			{
				anchor: 'missing-colon',
				heading: {
					kind: 'title',
					title: [
						{ kind: 'text', text: 'A missing ' },
						{ kind: 'code', text: ':' }
					]
				},
				blocks: [{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'A block.' }] }]
			}
		]);
		expect(anchorsOf(section)).toStrictEqual(['syntaxerror', 'missing-colon']);
	});

	it('reads the drawing of an entry, right under its heading, as an element of the map is drawn', () => {
		const section = read(
			'the-map',
			'# The map\n\n## Goals\n\n### Item slot {#item-slot}\n\n```drawing\ngoal-item\n```\n\nAn item ends here.'
		);
		expect(section.parts[0]?.entries).toStrictEqual([
			{
				anchor: 'item-slot',
				heading: {
					kind: 'title',
					title: [{ kind: 'text', text: 'Item slot' }],
					drawing: 'goal-item'
				},
				blocks: [{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'An item ends here.' }] }]
			}
		]);
	});

	it('reads the end of a line in a cell of a table, as GitHub writes it', () => {
		const section = read(
			'errors',
			'# Errors\n\n| Family | Errors |\n| :--- | :--- |\n| `NameError` | [A typo](#typo)<br>A call<br/>Last |'
		);
		const [table] = section.blocks;
		expect(table?.kind === 'lookup' ? table.table.rows : []).toStrictEqual([
			[
				[{ kind: 'code', text: 'NameError' }],
				[
					{
						kind: 'link',
						to: { section: 'errors', anchor: 'typo' },
						children: [{ kind: 'text', text: 'A typo' }]
					},
					{ kind: 'break' },
					{ kind: 'text', text: 'A call' },
					{ kind: 'break' },
					{ kind: 'text', text: 'Last' }
				]
			]
		]);
	});

	it('reads a table, its results in bold, and the tables that follow one another side by side', () => {
		const section = read(
			'conditions',
			[
				'# Conditions',
				'## Truth',
				'| `a` | **`not a`** |\n| --- | --- |\n| `true` | `false` |\n| x | *y* |',
				'| `b` |\n| --- |\n| `false` |',
				'Then a sentence.',
				'| `c` |\n| --- |\n| `true` |'
			].join('\n\n')
		);
		const code = (text: string) => [{ kind: 'code', text }];
		expect(section.parts[0]?.blocks).toStrictEqual([
			{
				kind: 'tables',
				tables: [
					{
						columns: [
							{ title: code('a'), result: false },
							{ title: code('not a'), result: true }
						],
						rows: [
							[code('true'), code('false')],
							[
								[{ kind: 'text', text: 'x' }],
								[{ kind: 'emphasis', children: [{ kind: 'text', text: 'y' }] }]
							]
						]
					},
					{ columns: [{ title: code('b'), result: false }], rows: [[code('false')]] }
				]
			},
			{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'Then a sentence.' }] },
			{
				kind: 'tables',
				tables: [{ columns: [{ title: code('c'), result: false }], rows: [[code('true')]] }]
			}
		]);
	});

	it('reads a table to look things up in, every column aligned left, its links in its cells', () => {
		const section = read(
			'conventions',
			[
				'# Conventions',
				'| Convention | **Checked** |\n| :--- | :--- |\n| [Four spaces](#four-spaces) | `true` |',
				'## Four spaces'
			].join('\n\n')
		);
		const text = (words: string) => [{ kind: 'text', text: words }];
		// A heading in bold stays a stress, and `true` a word of code: no result, no value lit.
		expect(section.blocks).toStrictEqual([
			{
				kind: 'lookup',
				table: {
					columns: [text('Convention'), [{ kind: 'strong', children: text('Checked') }]],
					rows: [
						[
							[
								{
									kind: 'link',
									to: { section: 'conventions', anchor: 'four-spaces' },
									children: text('Four spaces')
								}
							],
							[{ kind: 'code', text: 'true' }]
						]
					]
				}
			}
		]);
	});

	it('keeps a table to look things up in apart from the tables beside it', () => {
		const section = read(
			'first',
			[
				'# First',
				'| `a` |\n| --- |\n| `true` |',
				'| Name |\n| :--- |\n| x |',
				'| Name |\n| :--- |\n| y |',
				'| `b` |\n| --- |\n| `false` |'
			].join('\n\n')
		);
		expect(section.blocks.map((block) => block.kind)).toStrictEqual([
			'tables',
			'lookup',
			'lookup',
			'tables'
		]);
	});

	it.each([
		['a section without its title', '## Move', 'first.md, line 1: a section starts with its title'],
		['an empty file', '', 'first.md: a section starts with its title'],
		['a second title', '# First\n\n# Second', 'line 3: a section has one title'],
		['a deeper heading', '# First\n\n## Move\n\n#### Deeper', 'line 5: a section has one title'],
		[
			'an entry outside a part',
			'# First\n\n### `forward()`',
			'line 3: an entry `###` stands in a part'
		],
		[
			'an entry named by words without its anchor',
			'# First\n\n## Move\n\n### A missing `:`',
			'line 5: an entry named by a few words writes its anchor at their end'
		],
		[
			'an entry with an anchor alone',
			'# First\n\n## Move\n\n### {#missing-colon}',
			'line 5: the heading `missing-colon` has no title'
		],
		[
			'an anchor given twice',
			'# First\n\n## Move\n\n### `move`',
			'line 5: the anchor `move` is empty, or given twice'
		],
		[
			'another name of an entry given twice',
			'# First\n\n## Sense\n\n### `front_is_clear()` `left_is_clear()`\n\n### `left_is_clear()`',
			'line 7: the anchor `left_is_clear` is empty, or given twice'
		],
		[
			'an example without its map',
			'# First\n\n```stepwise\nforward()\n```',
			'line 3: an example is followed by its map'
		],
		[
			'an example marked with another word',
			`# First\n\n\`\`\`stepwise forever\nforward()\n\`\`\`\n\n\`\`\`map\n${MAP}\n\`\`\``,
			'line 3: an example is `stepwise`, `stepwise endless` when it never ends, or `stepwise error` when it has an error'
		],
		[
			'a map that follows an example refused',
			`# First\n\n\`\`\`stepwise error\nfoward()\n\`\`\`\n\nIt is refused.\n\n\`\`\`map\n${MAP}\n\`\`\``,
			'line 9: a block of code is an example'
		],
		[
			'a map marked with a word',
			`# First\n\n\`\`\`stepwise\nforward()\n\`\`\`\n\n\`\`\`map endless\n${MAP}\n\`\`\``,
			'line 7: a map is a block `map`, without a word after it'
		],
		[
			'a map without its example',
			`# First\n\n\`\`\`map\n${MAP}\n\`\`\``,
			'line 3: a block of code is an example'
		],
		[
			'a drawing that names none',
			'# First\n\n## Goals\n\n### Slot {#slot}\n\n```drawing\nslot\n```',
			'line 7: no drawing is named `slot`'
		],
		[
			'a drawing marked with a word',
			'# First\n\n## Goals\n\n### Slot {#slot}\n\n```drawing large\ngoal-item\n```',
			'line 7: a drawing is a block `drawing`, without a word after it'
		],
		[
			'a drawing outside an entry',
			'# First\n\n## Goals\n\n```drawing\ngoal-item\n```',
			'line 5: a block `drawing` stands right under the heading `###` of its entry'
		],
		[
			'a drawing under what an entry says',
			'# First\n\n## Goals\n\n### Slot {#slot}\n\nAn item ends here.\n\n```drawing\ngoal-item\n```',
			'line 9: a block `drawing` stands right under the heading `###` of its entry'
		],
		[
			'a second drawing of an entry',
			'# First\n\n## Goals\n\n### Slot {#slot}\n\n```drawing\ngoal-item\n```\n\n```drawing\nitem\n```',
			'line 11: a block `drawing` stands right under the heading `###` of its entry'
		],
		[
			'a drawing of an entry named by its names',
			'# First\n\n## Carry\n\n### `pick_up()`\n\n```drawing\nitem\n```',
			'line 7: a block `drawing` draws an entry named by a few words, not by its names'
		],
		[
			'a block of another language',
			'# First\n\n```python\npass\n```',
			'line 3: a block of code is an example'
		],
		['a quote', '# First\n\n> Said.', 'line 3: the manual reads no blockquote'],
		[
			'a table without its line under its headings, read as a paragraph',
			'# First\n\nThe colors:\n\n| a | b |\n| 1 | 2 |',
			'line 5: a table has its line `| --- |` under its headings'
		],
		[
			'a table aligned left on some of its columns alone',
			'# First\n\n| a | b |\n| :-- | --- |\n| 1 | 2 |',
			'line 3: a table is aligned left on every column'
		],
		[
			'a table centered',
			'# First\n\n| a | b |\n| :-: | :-: |\n| 1 | 2 |',
			'line 3: a table is aligned left on every column'
		],
		[
			'a row with a cell too few',
			'# First\n\n| a | b |\n| --- | --- |\n| 1 |',
			'line 5: a row of this table has 2 cells, one per column'
		],
		[
			'a row of a table to look things up in with a cell too few',
			'# First\n\n| a | b |\n| :--- | :--- |\n| 1 |',
			'line 5: a row of this table has 2 cells, one per column'
		],
		[
			'a heading of a table and a row of it both wrong, the first in the file named',
			'# First\n\n| [a](https://example.org) | b |\n| --- | --- |\n| 1 | 2 | 3 |',
			'line 3: the link `https://example.org` leads to no place of the manual'
		],
		[
			'a row with a cell too many',
			'# First\n\n| a | b |\n| --- | --- |\n| 1 | 2 | 3 |',
			'line 5: a row of this table has 2 cells, one per column'
		],
		[
			'an anchor badly written',
			'# First\n\n## Déplacer {#Move}',
			'line 3: an anchor is written `{#move}`'
		],
		[
			'a part with an anchor alone',
			'# First\n\n## {#move}',
			'line 3: the heading `move` has no title'
		],
		[
			'an anchor written twice',
			'# First\n\n## Move\n\n## Déplacer {#move}',
			'line 5: the anchor `move` is empty, or given twice'
		],
		[
			'an item of two paragraphs',
			'# First\n\n- one\n\n  more',
			'line 3: an item of a list is one paragraph'
		],
		[
			'a picture',
			'# First\n\n![A robot](robot.svg)',
			'line 3: the manual reads no image in a sentence'
		],
		[
			'HTML in a sentence',
			'# First\n\nA <kbd>key</kbd>.',
			'line 3: the manual reads no HTML in a sentence, but `<br>` in a cell of a table'
		],
		[
			'the end of a line in a paragraph',
			'# First\n\nOne<br>two.',
			'line 3: the manual reads no HTML in a sentence, but `<br>` in a cell of a table'
		],
		[
			'other HTML in a cell of a table',
			'# First\n\n| a |\n| :--- |\n| <kbd>x</kbd> |',
			'line 5: the manual reads no HTML in a sentence, but `<br>` in a cell of a table'
		],
		[
			'a link out of the manual',
			'# First\n\n[A site](https://example.com)',
			'line 3: the link `https://example.com` leads to no place'
		],
		[
			'a link by a path',
			'# First\n\n[Up](../levels)',
			'line 3: the link `../levels` leads to no place'
		]
	])('refuses %s, with its line', (_, markdown, reason) => {
		expect(() => read('first', markdown)).toThrow(reason);
	});
});
