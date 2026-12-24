// The drawings of the robot that becomes the head of the logo end as the logo, which a learner who
// asked for less motion sees at once: each holds the shapes of logo.svg as they are, and hides the
// parts of the robot that go (see World elements in docs/technical-choices.md). The shadows of the
// robot and of the item have the shape of what casts them, and the floor the color that the map
// draws under the corners of the walls. The robot of the licence is the logo with its graduation cap,
// in front of the wall and of the floor of the map.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { robotToLogoDrawing, robotToLogoLitDrawing } from './elements.ts';

/** The text of a drawing, by the name of its file. */
function readDrawing(name: string): string {
	const file = `../../../docs/mockups/world-elements/daylight/${name}.svg`;
	return readFileSync(new URL(file, import.meta.url), 'utf8');
}

const logoDrawing = readDrawing('logo');

/** A shape of a drawing: its tag and its attributes. */
interface Shape {
	tag: string;
	attributes: Map<string, string>;
}

function shapesOf(drawing: string): Shape[] {
	return [...drawing.matchAll(/<(rect|circle|path)\b([^>]*?)\/>/gu)].map(([, tag, attributes]) => ({
		tag: tag ?? '',
		attributes: new Map(
			[...(attributes ?? '').matchAll(/([\w-]+)="([^"]*)"/gu)].map(([, name, value]) => [
				name ?? '',
				value ?? ''
			])
		)
	}));
}

/**
 * A shape as the logo draws it: its tag and its attributes in the order of their names, but those
 * that only an animation reads, its class and the length of its path.
 */
function drawn({ tag, attributes }: Shape): string {
	const kept = [...attributes]
		.filter(([name]) => name !== 'class' && name !== 'pathLength')
		.map(([name, value]) => `${name}="${value}"`)
		.sort();
	return [tag, ...kept].join(' ');
}

/** A number of a shape, `NaN` when it has none. */
function numberOf(shape: Shape, name: string): number {
	return Number(shape.attributes.get(name) ?? Number.NaN);
}

/** Whether a rectangle lies inside another. */
function inside(shape: Shape, box: Shape): boolean {
	const of = (rectangle: Shape) => ({
		left: numberOf(rectangle, 'x'),
		top: numberOf(rectangle, 'y'),
		right: numberOf(rectangle, 'x') + numberOf(rectangle, 'width'),
		bottom: numberOf(rectangle, 'y') + numberOf(rectangle, 'height')
	});
	const [inner, outer] = [of(shape), of(box)];
	return (
		inner.left >= outer.left &&
		inner.top >= outer.top &&
		inner.right <= outer.right &&
		inner.bottom <= outer.bottom
	);
}

describe.each([
	['the robot that becomes the head of the title screen', robotToLogoDrawing],
	['the robot with its eyes lit that becomes the head of the success panel', robotToLogoLitDrawing]
])('%s', (_name, drawing) => {
	const shapes = shapesOf(drawing);
	const logoShapes = shapesOf(logoDrawing);
	const places = logoShapes.map((shape) => shapes.map(drawn).indexOf(drawn(shape)));

	it('holds every shape of logo.svg as it is, in its order', () => {
		expect(logoShapes.length).toBeGreaterThan(0);
		for (const [index, shape] of logoShapes.entries()) {
			expect(places[index], drawn(shape)).toBeGreaterThanOrEqual(0);
		}
		// A drawing paints its shapes in their order: a visor before the body would be hidden.
		expect(places).toEqual([...places].sort((a, b) => a - b));
	});

	it('hides every other shape as it ends: at opacity 0, of no size, or under the body', () => {
		const body = shapes[places[0] ?? -1];
		expect(body?.attributes.get('class')).toBe('body');
		for (const [index, shape] of shapes.entries()) {
			if (places.includes(index)) continue;
			const hidden =
				shape.attributes.get('opacity') === '0' ||
				numberOf(shape, 'r') === 0 ||
				numberOf(shape, 'width') === 0 ||
				(body !== undefined && index < (places[0] ?? -1) && inside(shape, body));
			expect(hidden, drawn(shape)).toBe(true);
		}
	});
});

/** The color of a token that both themes share. */
function sharedColor(token: string): string | undefined {
	const styles = readFileSync(new URL('./styles/colors.css', import.meta.url), 'utf8');
	return new RegExp(`${token}: (#[0-9a-f]{6});`, 'u').exec(styles)?.[1];
}

describe.each([
	['robot', 3],
	['item', 1]
])('the shadow of the %s', (name, count) => {
	it('is the shapes of its outline, in the ink of the world', () => {
		const ink = sharedColor('--world-ink');
		const outline = shapesOf(readDrawing(name)).slice(0, count);
		expect(outline).toHaveLength(count);
		for (const { attributes } of outline) attributes.set('fill', ink ?? '');
		expect(shapesOf(readDrawing(`${name}-shadow`)).map(drawn)).toEqual(outline.map(drawn));
	});
});

describe('the robot of the licence', () => {
	const drawing = shapesOf(readDrawing('licence-robot'));

	it('is the logo with its graduation cap as it is, over everything else', () => {
		const graduate = shapesOf(readDrawing('logo-graduate')).map(drawn);
		expect(graduate.length).toBeGreaterThan(0);
		expect(drawing.map(drawn).slice(-graduate.length)).toEqual(graduate);
	});

	it.each([['--floor'], ['--wall'], ['--wall-front']])('has the %s of the map', (token) => {
		const fills = drawing.map(({ attributes }) => attributes.get('fill'));
		expect(fills).toContain(sharedColor(token));
	});
});

describe('the floor', () => {
	it('has the color that the map draws under the corners of the walls', () => {
		const [ground] = shapesOf(readDrawing('floor'));
		expect(ground?.attributes.get('fill')).toBe(sharedColor('--floor'));
	});
});
