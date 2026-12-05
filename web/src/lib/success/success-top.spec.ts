// The head of the success panel ends as the logo, which a learner who asked for less motion sees at
// once: its drawing is the one copy of the drawings of the world in the page (see World elements in
// docs/technical-choices.md), which this test holds to logo.svg and to the head of the mock-up.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** The text of a file, from this folder. */
function fileText(path: string): string {
	return readFileSync(new URL(path, import.meta.url), 'utf8');
}

/**
 * The shapes of a drawing, each as its tag and its attributes in the order of their names, but
 * those that only the animation reads: its class and the length of its path.
 */
function shapesOf(drawing: string): string[] {
	return [...drawing.matchAll(/<(rect|circle|path)\b([^>]*?)\/>/gu)].map(([, tag, attributes]) => {
		const kept = [...(attributes ?? '').matchAll(/([\w-]+)="([^"]*)"/gu)]
			.filter(([, name]) => name !== 'class' && name !== 'pathLength')
			.map(([, name, value]) => `${name ?? ''}="${value ?? ''}"`)
			.sort();
		return [tag, ...kept].join(' ');
	});
}

describe('the head of the success panel', () => {
	const logo = fileText('../../../../docs/mockups/world-elements/daylight/logo.svg');
	const component = fileText('./success-top.svelte');
	const head = /<svg class="head"[\s\S]*?<\/svg>/u.exec(component)?.[0] ?? '';

	it('is found in the component', () => {
		expect(shapesOf(head).length).toBeGreaterThan(0);
	});

	it('holds every shape of logo.svg as it is, in its order, so that it ends as the logo', () => {
		const shapes = shapesOf(head);
		const logoShapes = shapesOf(logo);
		expect(logoShapes.length).toBeGreaterThan(0);
		// A drawing paints its shapes in their order: a visor before the body would be hidden.
		const places = logoShapes.map((shape) => shapes.indexOf(shape));
		for (const [index, shape] of logoShapes.entries()) {
			expect(places[index], shape).toBeGreaterThanOrEqual(0);
		}
		expect(places).toEqual([...places].sort((a, b) => a - b));
	});

	it('draws the shapes of the head of the mock-up, in its order', () => {
		const mockup = fileText('../../../../docs/mockups/interface/block-success.js');
		const mockupHead = /<svg class="success-head"[\s\S]*?<\/svg>/u.exec(mockup)?.[0] ?? '';
		expect(shapesOf(mockupHead).length).toBeGreaterThan(0);
		expect(shapesOf(head)).toEqual(shapesOf(mockupHead));
	});
});
