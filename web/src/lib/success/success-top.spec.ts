// The head of the success panel turns the robot into the logo: its drawing ends as the logo (held
// by elements.spec.ts), and its animations bring the body and the visor from where robot.svg draws
// them, which this test holds, so that a robot drawn again changes the panel too.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** The text of a file, from this folder. */
function fileText(path: string): string {
	return readFileSync(new URL(path, import.meta.url), 'utf8');
}

/** The figures of each shape of a drawing, in its order. */
function shapeFigures(drawing: string): Map<string, number>[] {
	return [...drawing.matchAll(/<(?:rect|circle|path)\b([^>]*?)\/>/gu)].map(
		([, attributes]) =>
			new Map(
				[...(attributes ?? '').matchAll(/([\w-]+)="([\d.]+)"/gu)].map(([, name, value]) => [
					name ?? '',
					Number(value)
				])
			)
	);
}

/** The figures that an animation of the component starts from, in pixels: `from { x: 16px; … }`. */
function keyframeStart(component: string, name: string): Map<string, number> {
	const start = new RegExp(`@keyframes ${name}\\s*\\{\\s*from\\s*\\{([^}]*)\\}`, 'u').exec(
		component
	)?.[1];
	return new Map(
		[...(start ?? '').matchAll(/([\w-]+):\s*([\d.]+)px/gu)].map(([, figure, value]) => [
			figure ?? '',
			Number(value)
		])
	);
}

describe('the head of the success panel', () => {
	const component = fileText('./success-top.svelte');
	// The shapes of robot.svg: its two tracks, its body, its visor, its eyes, its bay.
	const [, , body, visor] = shapeFigures(
		fileText('../../../../docs/mockups/world-elements/daylight/robot.svg')
	);

	it.each([
		['body', body],
		['visor', visor]
	])('brings the %s from where robot.svg draws it', (name, shape) => {
		const start = keyframeStart(component, name);
		expect(start.size).toBeGreaterThan(0);
		for (const [figure, value] of start) {
			expect(shape?.get(figure), `${name} ${figure}`).toBe(value);
		}
	});
});
