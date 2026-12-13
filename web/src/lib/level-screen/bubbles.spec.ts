import { describe, expect, it } from 'vitest';
import { Bubbles } from './bubbles.svelte.ts';

/** Bubbles beside a command menu that remembers what it was asked. */
function bubbles() {
	const asked: string[] = [];
	const shown = new Bubbles({
		close: () => asked.push('close'),
		toggle: () => asked.push('toggle')
	});
	return { shown, asked };
}

/** What shows: under the place of the level, and the legend. */
function seen({ under, legend }: Bubbles) {
	return { under, legend };
}

describe('the bubbles beside the work', () => {
	it('show nothing at first', () => {
		expect(seen(bubbles().shown)).toEqual({ under: undefined, legend: false });
	});

	it('show the bubble of the goal in place of the legend and of the offer, closing the command menu', () => {
		const { shown, asked } = bubbles();
		shown.openLegend();
		shown.offerHint();
		shown.openGoal();
		expect(seen(shown)).toEqual({ under: 'goal', legend: false });
		expect(shown.goal).toBe(true);
		expect(asked).toEqual(['close', 'close', 'close']);
	});

	it('show the legend in place of the bubble of the goal, closing the command menu', () => {
		const { shown, asked } = bubbles();
		shown.openGoal();
		shown.openLegend();
		expect(seen(shown)).toEqual({ under: undefined, legend: true });
		expect(asked).toEqual(['close', 'close']);
	});

	it('show the offer of the hint in place of the bubble of the goal, closing the command menu', () => {
		const { shown, asked } = bubbles();
		shown.openGoal();
		shown.offerHint();
		expect(seen(shown)).toEqual({ under: 'offer', legend: false });
		expect(shown.goal).toBe(false);
		expect(asked).toEqual(['close', 'close']);
	});

	it('leave the offer of the hint beside the legend, whichever comes first', () => {
		const { shown } = bubbles();
		shown.offerHint();
		shown.openLegend();
		expect(seen(shown)).toEqual({ under: 'offer', legend: true });
		expect(shown.offer).toBe(true);
		const other = bubbles().shown;
		other.openLegend();
		other.offerHint();
		expect(seen(other)).toEqual({ under: 'offer', legend: true });
	});

	it('close one bubble at a time, and only one that shows', () => {
		const { shown } = bubbles();
		shown.offerHint();
		shown.openLegend();
		shown.close('goal');
		expect(seen(shown)).toEqual({ under: 'offer', legend: true });
		shown.close('legend');
		expect(seen(shown)).toEqual({ under: 'offer', legend: false });
		shown.close('offer');
		expect(seen(shown)).toEqual({ under: undefined, legend: false });
		// The offer, closing as the goal shows in its place, leaves the goal open.
		shown.openGoal();
		shown.close('offer');
		expect(seen(shown)).toEqual({ under: 'goal', legend: false });
	});

	it('close every bubble as the command menu opens, which they would cover', () => {
		const { shown, asked } = bubbles();
		shown.offerHint();
		shown.openLegend();
		shown.toggleMenu();
		expect(seen(shown)).toEqual({ under: undefined, legend: false });
		expect(asked).toEqual(['close', 'close', 'toggle']);
	});

	it('close every bubble as a program starts', () => {
		const { shown } = bubbles();
		shown.openGoal();
		shown.openLegend();
		shown.offerHint();
		shown.programStarted();
		expect(seen(shown)).toEqual({ under: undefined, legend: false });
	});

	it('close the bubbles of the level before as another one shows, whose goal may open by itself', () => {
		const { shown } = bubbles();
		shown.offerHint();
		shown.openLegend();
		shown.levelArrived(false);
		expect(seen(shown)).toEqual({ under: undefined, legend: false });
		shown.openLegend();
		shown.levelArrived(true);
		expect(seen(shown)).toEqual({ under: 'goal', legend: false });
	});

	it('show the drawer of the manual in place of the bubbles, beside the command menu', () => {
		const { shown, asked } = bubbles();
		shown.offerHint();
		shown.openLegend();
		shown.openDrawer();
		expect(seen(shown)).toEqual({ under: undefined, legend: false });
		expect(shown.drawer).toBe(true);
		// The command menu opens and closes beside it, which it leaves where it is.
		shown.toggleMenu();
		expect(shown.drawer).toBe(true);
		expect(asked).toEqual(['close', 'close', 'toggle']);
	});

	it('close the drawer as a bubble opens in its place', () => {
		const opened = (open: (shown: Bubbles) => void) => {
			const { shown } = bubbles();
			shown.openDrawer();
			open(shown);
			return shown.drawer;
		};
		expect(
			opened((shown) => {
				shown.openGoal();
			})
		).toBe(false);
		expect(
			opened((shown) => {
				shown.offerHint();
			})
		).toBe(false);
		expect(
			opened((shown) => {
				shown.openLegend();
			})
		).toBe(false);
	});

	it('close the drawer by itself, as a program starts, and as another level shows', () => {
		const { shown } = bubbles();
		shown.openDrawer();
		shown.close('legend');
		expect(shown.drawer).toBe(true);
		shown.close('drawer');
		expect(shown.drawer).toBe(false);
		shown.openDrawer();
		shown.programStarted();
		expect(shown.drawer).toBe(false);
		shown.openDrawer();
		shown.levelArrived(false);
		expect(shown.drawer).toBe(false);
	});
});
