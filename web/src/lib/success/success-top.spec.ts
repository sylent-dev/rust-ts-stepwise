// The head of the success panel ends as the logo, which a learner who asked for less motion sees at
// once: its drawing is the one copy of the drawings of the world in the page (see World elements in
// docs/technical-choices.md), which this test holds to logo.svg.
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

	it('holds every shape of logo.svg as it is, so that it ends as the logo', () => {
		const shapes = shapesOf(head);
		const logoShapes = shapesOf(logo);
		expect(logoShapes.length).toBeGreaterThan(0);
		for (const shape of logoShapes) {
			expect(shapes).toContain(shape);
		}
	});
});
