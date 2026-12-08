// The module the interface loads, called from TypeScript: checks the build of `npm run wasm`
// and its JavaScript glue together. The browser fetches the module; the test reads its file.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	check,
	classifyLine,
	coreVersion,
	Level,
	Sandbox,
	type Cell,
	type ForeignWord,
	type MapElement,
	type Span,
	type StretchKind,
	usedWords
} from '#lib/wasm/stepwise.js';
import { corridor, levelFile, levelOf, loadTestCore, sandboxOf } from './test-support.ts';

const workspaceVersion = /\[workspace\.package\]\nversion = "([^"]+)"/.exec(
	readFileSync(new URL('../../../../Cargo.toml', import.meta.url), 'utf8')
)?.[1];

loadTestCore();

describe('the WebAssembly module', () => {
	it('gives the version of the workspace, computed in Rust', () => {
		expect(workspaceVersion).toMatch(/^\d+\.\d+\.\d+/);
		expect(coreVersion()).toBe(workspaceVersion);
	});
});

describe('the checks before running', () => {
	/** What JavaScript cuts out of `source` with the place of an error. */
	function text(source: string, span: Span): string {
		return source.slice(span.from, span.to);
	}

	/** The code, the line and the text underlined of each error of `source`. */
	function found(source: string): [string, number, string][] {
		return check(source).map((error) => [
			error.kind.code,
			error.span.line,
			text(source, error.span)
		]);
	}

	it('find no error in a program that can run', () => {
		expect(check('let sides = 4\nrepeat sides:\n    forward()\n')).toEqual([]);
		expect(check('')).toEqual([]);
	});

	it('give the first syntax error alone, whatever the names around it', () => {
		expect(check('sidse = 1\nforward(\nturn()\n')).toEqual([
			{ span: { line: 2, from: 17, to: 18 }, kind: { code: 'unclosed-paren' } }
		]);
	});

	it('give every error of names in the order of the source, with its values', () => {
		const source = 'let red = 3\nprint(sides)\nlet sides = 4\nforward(sides)\n';
		expect(check(source)).toEqual([
			{
				span: { line: 1, from: 4, to: 7 },
				kind: { code: 'reserved-name', word: 'red', belongsTo: 'color' }
			},
			{
				span: { line: 2, from: 18, to: 23 },
				kind: {
					code: 'variable-before-let',
					name: 'sides',
					declared: { line: 3, from: 29, to: 34 }
				}
			},
			{
				span: { line: 4, from: 39, to: 46 },
				kind: { code: 'wrong-value-count', name: 'forward', expected: 0, given: 1 }
			}
		]);
	});

	it('give the values of an error of the lexer and of the parser', () => {
		expect(check('if done:\n      forward()\n')).toEqual([
			{
				span: { line: 2, from: 9, to: 15 },
				kind: { code: 'wrong-indent', found: 6, below: 0, above: 4 }
			}
		]);
		expect(check('let repeat = 3\n')).toEqual([
			{ span: { line: 1, from: 4, to: 10 }, kind: { code: 'keyword-as-name', keyword: 'repeat' } }
		]);
	});

	it('give the largest number as its digits, which a number of JavaScript would round', () => {
		expect(check('let most = 9223372036854775808\n')).toEqual([
			{
				span: { line: 1, from: 11, to: 30 },
				kind: { code: 'number-too-large', limit: '9223372036854775807' }
			}
		]);
	});

	it('give a character as a text, of two units for an emoji', () => {
		expect(check('print("\\🤖")\n')).toEqual([
			{ span: { line: 1, from: 7, to: 10 }, kind: { code: 'unknown-escape', escape: '🤖' } }
		]);
	});

	it('place an error after accents and an emoji where JavaScript counts it', () => {
		// An accent is one unit for JavaScript, an emoji two: the core counts one character for each.
		expect(found('let côté = "🤖 ok"\nprint(côté, "🤖🤖", sidse)\n')).toEqual([
			['not-snake-case', 1, 'côté'],
			['unknown-name', 2, 'sidse']
		]);
		expect(found('let sides = "côté 🤖"\nprint("🤖") forward()\n')).toEqual([
			['unexpected-token', 2, 'forward']
		]);
	});

	it('place an error at the end of a line between two characters', () => {
		const source = 'print("🤖") +\nforward()\n';
		expect(check(source)).toEqual([
			{ span: { line: 1, from: 13, to: 13 }, kind: { code: 'expected-value' } }
		]);
		expect(source.slice(0, 13)).toBe('print("🤖") +');
	});

	it('place an error in the text it was given, a line break with a carriage return included', () => {
		// The two units of each `\r\n` are counted: these places are those of this text, not those
		// of an editor, which counts one unit for a line break.
		expect(found('let côté = "🤖"\r\nprint(sidse)\r\n')).toEqual([
			['not-snake-case', 1, 'côté'],
			['unknown-name', 2, 'sidse']
		]);
	});

	it('give errors that TypeScript tells apart by their code', () => {
		const kind = check('print(sidse)\n')[0]?.kind;
		// Only some errors carry a name: this line compiles because the code narrows the type.
		expect(kind?.code === 'unknown-name' ? kind.name : undefined).toBe('sidse');
	});
});

describe('the words of the language', () => {
	it('cross by their type, which a table of the interface is keyed by', () => {
		// A table that names every word of the other languages: one more in the core, and this
		// line no longer compiles.
		const written = {
			elif: 'else if',
			def: 'function',
			var: 'let',
			const: 'let',
			for: 'repeat',
			continue: '',
			pass: '',
			none: '',
			null: ''
		} satisfies Record<ForeignWord, string>;
		const kind = check('if done:\n    forward()\nelif stuck:\n    turn_left()\n')[0]?.kind;
		expect(kind?.code === 'foreign-word' ? written[kind.word] : undefined).toBe('else if');
	});

	it('cross as they are written, a keyword and a built-in function too', () => {
		expect(check('if a && b:\n    forward()\n')[0]?.kind).toEqual({
			code: 'symbol-for-keyword',
			symbol: '&&',
			keyword: 'and'
		});
		expect(check('let none = 3\n')[0]?.kind).toEqual({ code: 'foreign-word', word: 'none' });
	});
});

describe('the words that a program uses', () => {
	it('cross as the column New writes them, each once, in the order of the program', () => {
		const program =
			'let doors = 0\nwhile front_is_clear():\n    forward()\n    doors = doors + 1\n';
		expect(usedWords(program)).toEqual(['let', '=', 'while', 'front_is_clear()', 'forward()', '+']);
	});

	it('are none for a program that uses no word, and nothing for one that the checks refuse', () => {
		expect(usedWords('# Paint the hall\n')).toEqual([]);
		expect(usedWords('foward()\n')).toBeUndefined();
	});
});

describe('the stretches of a line of code', () => {
	/** Each stretch of `line` as what it is and the text JavaScript cuts for it. */
	function read(line: string): [StretchKind, string][] {
		return classifyLine(line).map(({ kind, from, to }) => [kind, line.slice(from, to)]);
	}

	it('say what each one is, the blank characters left out', () => {
		expect(read('    if front_is_clear() and not here_is(red):  # go on')).toEqual([
			['keyword', 'if'],
			['function', 'front_is_clear'],
			['symbol', '('],
			['symbol', ')'],
			['keyword', 'and'],
			['keyword', 'not'],
			['function', 'here_is'],
			['symbol', '('],
			['color', 'red'],
			['symbol', ')'],
			['symbol', ':'],
			['comment', '# go on']
		]);
		expect(read('let done = sides == 4 or true')).toEqual([
			['keyword', 'let'],
			['name', 'done'],
			['symbol', '='],
			['name', 'sides'],
			['symbol', '=='],
			['number', '4'],
			['keyword', 'or'],
			['boolean', 'true']
		]);
		expect(classifyLine('')).toEqual([]);
		expect(classifyLine('        ')).toEqual([]);
	});

	it('are plain objects, placed where JavaScript counts them', () => {
		// An accent is one unit for JavaScript, an emoji two: the core counts one character for each.
		expect(classifyLine('let côté = "🤖" # 🤖')).toEqual([
			{ kind: 'keyword', from: 0, to: 3 },
			{ kind: 'name', from: 4, to: 8 },
			{ kind: 'symbol', from: 9, to: 10 },
			{ kind: 'text', from: 11, to: 15 },
			{ kind: 'comment', from: 16, to: 20 }
		]);
	});

	it('keep a word of another language a name, before a parenthesis too', () => {
		expect(read('elif (stuck):')).toEqual([
			['name', 'elif'],
			['symbol', '('],
			['name', 'stuck'],
			['symbol', ')'],
			['symbol', ':']
		]);
	});

	it('read the lines of a text cut on `\\n`, a carriage return left at their end', () => {
		const lines = 'forward()\r\nprint("🤖")\r\n'.split('\n');
		expect(lines.map(read)).toEqual([
			[
				['function', 'forward'],
				['symbol', '('],
				['symbol', ')']
			],
			[
				['function', 'print'],
				['symbol', '('],
				['text', '"🤖"'],
				['symbol', ')']
			],
			[]
		]);
	});

	it('are given for a line that is wrong, as a line being typed is', () => {
		expect(read('print("I am stu')).toEqual([
			['function', 'print'],
			['symbol', '('],
			['text', '"I am stu']
		]);
		expect(read("let a = 'x' ;")).toEqual([
			['keyword', 'let'],
			['name', 'a'],
			['symbol', '='],
			['invalid', "'"],
			['name', 'x'],
			['invalid', "'"],
			['invalid', ';']
		]);
	});
});

describe('a level file', () => {
	// Two maps: a corner to paint, with an item to bring back; then a corridor, the item carried.
	const LEVEL = `
version = 1
level_code = "GREEN-OWL"

starting_code = '''
# Paint the corner
repeat 2:
    forward()
'''

[[maps]]
terrain = '''
..#
...
'''
robot = { at = [0, 0], facing = "east" }
items = [[2, 1]]
paints = [{ color = "blue", path = [[0, 1], [1, 1]] }]

[maps.goals]
robot_at = [1, 1]
paints = [{ color = "red", path = [[0, 0], [1, 0], [1, 1]] }]
nothing_else_painted = true
items_at = [[0, 0]]
carrying = false

[[maps]]
terrain = '''
....
'''
robot = { at = [3, 0], facing = "west", carrying = true }

[maps.goals]
items_at = [[0, 0]]
`;

	it('gives the code the learner starts with, as written', () => {
		using level = new Level(LEVEL);
		expect(level.startingCode()).toBe('# Paint the corner\nrepeat 2:\n    forward()\n');
	});

	it('counts its maps without building them', () => {
		using level = new Level(LEVEL);
		expect(level.mapCount()).toBe(2);
	});

	it('gives the world of each map as plain objects', () => {
		using level = new Level(LEVEL);
		const empty: Cell = { type: 'floor', item: false };
		// A key is left out rather than undefined: a cell without paint has no `paint`.
		expect(level.maps().map((map) => map.world)).toStrictEqual([
			{
				width: 3,
				height: 2,
				cells: [
					empty,
					empty,
					{ type: 'wall' },
					{ type: 'floor', paint: { color: 'blue', passages: ['east'] }, item: false },
					{ type: 'floor', paint: { color: 'blue', passages: ['west'] }, item: false },
					{ type: 'floor', item: true }
				],
				robot: { position: { x: 0, y: 0 }, direction: 'east', carrying: false }
			},
			{
				width: 4,
				height: 1,
				cells: [empty, empty, empty, empty],
				robot: { position: { x: 3, y: 0 }, direction: 'west', carrying: true }
			}
		]);
	});

	it('gives the goals of each map that have a cell, to mark on it', () => {
		using level = new Level(LEVEL);
		expect(level.maps().map((map) => map.goals)).toStrictEqual([
			{
				robotAt: { x: 1, y: 1 },
				paints: [
					{ at: { x: 0, y: 0 }, color: 'red', passages: ['east'] },
					{ at: { x: 1, y: 0 }, color: 'red', passages: ['south', 'west'] },
					{ at: { x: 1, y: 1 }, color: 'red', passages: ['north'] }
				],
				itemsAt: [{ x: 0, y: 0 }]
			},
			{ paints: [], itemsAt: [{ x: 0, y: 0 }] }
		]);
	});

	it('gives the elements of each map in the order of the legend', () => {
		using level = new Level(LEVEL);
		// The paint lies on the first map and is to paint there; the robot carries the item of
		// the second one.
		expect(level.maps().map((map) => map.elements)).toStrictEqual([
			[
				'floor',
				'wall',
				'paint',
				'goal-paint',
				'item',
				'goal-item',
				'robot',
				'goal-stand',
				'goal-missed'
			],
			['floor', 'item', 'goal-item', 'robot', 'goal-missed']
		]);
	});

	it('gives the elements that it shows first, as its file names them', () => {
		using level = new Level(LEVEL);
		expect(level.newElements()).toStrictEqual([]);
		using bringing = new Level(
			LEVEL.replace('starting_code', "new_elements = ['goal-item', 'item']\nstarting_code")
		);
		expect(bringing.newElements()).toStrictEqual(['goal-item', 'item']);
	});

	it('gives each element under the name that a level file writes', () => {
		const names = [
			'floor',
			'wall',
			'paint',
			'goal-paint',
			'item',
			'goal-item',
			'robot',
			'goal-stand',
			'goal-missed'
		];
		using level = new Level(
			LEVEL.replace('starting_code', `new_elements = ${JSON.stringify(names)}\nstarting_code`)
		);
		expect(level.newElements()).toStrictEqual(names);
	});

	it('gives elements that a table of the interface is keyed by', () => {
		// A table that names every element: one more in the core, and this line no longer
		// compiles.
		const drawn = {
			floor: 'floor',
			wall: 'wall',
			paint: 'a stroke',
			'goal-paint': 'a stroke',
			item: 'item',
			'goal-item': 'goalItem',
			robot: 'robot',
			'goal-stand': 'goalStand',
			'goal-missed': 'goalMissed'
		} satisfies Record<MapElement, string>;
		using level = new Level(LEVEL);
		expect(level.maps()[1]?.elements.map((element) => drawn[element])).toEqual([
			'floor',
			'item',
			'goalItem',
			'robot',
			'goalMissed'
		]);
	});

	it('gives cells that TypeScript tells apart by their type', () => {
		using level = new Level(LEVEL);
		const cells = level.maps()[0]?.world.cells ?? [];
		// Only a floor cell has a paint: this line compiles because the type narrows the cell.
		const colors = cells.map((cell) => (cell.type === 'floor' ? cell.paint?.color : undefined));
		expect(colors).toEqual([undefined, undefined, undefined, 'blue', 'blue', undefined]);
	});

	it('throws an error that says why a file is refused', () => {
		const onWall = levelOf(
			`terrain = '.#.'\nrobot = { at = [1, 0], facing = "east" }\n\n[maps.goals]\nrobot_at = [2, 0]\n`
		);
		// The sentences are those of the core, tested there: one of a map, one of the file, and
		// the start of what the reader of TOML says.
		expect(() => new Level(onWall)).toThrow(new Error('map 1: [1, 0] is a wall'));
		expect(() => new Level('version = 2\n')).toThrow(
			new Error('the file has version 2, while this core reads version 1')
		);
		expect(() => new Level('version = \n')).toThrow(/^TOML parse error/);
	});
});

describe('the file of the sandbox', () => {
	it('gives its starting code and its world as a plain object', () => {
		const small = `version = 1\nstarting_code = '# Try'\n\n[map]\nterrain = '.#'\nrobot = { at = [0, 0], facing = "north" }\n`;
		using sandbox = new Sandbox(small);
		expect(sandbox.startingCode()).toBe('# Try');
		expect(sandbox.world()).toStrictEqual({
			width: 2,
			height: 1,
			cells: [{ type: 'floor', item: false }, { type: 'wall' }],
			robot: { position: { x: 0, y: 0 }, direction: 'north', carrying: false }
		});
	});

	it('gives the elements of its map, without goals', () => {
		const small = `version = 1\nstarting_code = '# Try'\n\n[map]\nterrain = '.#'\nrobot = { at = [0, 0], facing = "north" }\n`;
		using sandbox = new Sandbox(small);
		expect(sandbox.elements()).toStrictEqual(['floor', 'wall', 'robot']);
	});

	it('reads the file of the website, whatever its map becomes', () => {
		using sandbox = new Sandbox(levelFile('sandbox'));
		const world = sandbox.world();
		expect(world.cells).toHaveLength(world.width * world.height);
		expect(check(sandbox.startingCode())).toEqual([]);
	});

	it('throws the error of a file that has goals, or that is the one of a level', () => {
		const withGoals = sandboxOf(corridor('..', '\n[map.goals]\nrobot_at = [1, 0]\n'));
		expect(() => new Sandbox(withGoals)).toThrow(
			new Error('the map of the sandbox, or of an example, has goals')
		);
		expect(() => new Sandbox(levelOf(corridor('..')))).toThrow(/^TOML parse error/);
	});
});
