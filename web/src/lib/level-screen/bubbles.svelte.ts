// What opens beside the work on the level screen without blocking it, and the rules between them
// (see Level screen and Map in specs.md), all in one place: the bubble of the goal and the offer
// of its hint, under the place of the level, which take the place of each other; the legend of
// the map, under its button, which takes the place of the bubble of the goal, and the other way
// round, the two covering each other on a narrow window, and which leaves the offer where it is;
// the command menu, at the cursor of the code, which the bubbles would cover: it opens alone and
// closes as one of them opens; the drawer of the manual, over the map and the panels, which takes
// the place of the bubbles, and the other way round, and stays beside the command menu, in the
// code. A program that starts closes the bubbles and the drawer, so that the map shows, and
// another level too, whose goal opens by itself the first time. Without a page, so that each rule
// is tested; the level screen draws them, and keeps what they change in the progress.

/** What the bubbles ask of the command menu: to close, or to open and close. */
export interface MenuControls {
	close(): void;
	toggle(): void;
}

/** What shows under the place of a level, one at a time. */
export type Under = 'goal' | 'offer';

/**
 * What closes itself: the bubble of the goal, the offer of the hint, the legend, or the drawer of
 * the manual.
 */
export type Bubble = Under | 'legend' | 'drawer';

export class Bubbles {
	/** What shows under the place of the level; nothing at first. */
	under = $state<Under>();
	/** Whether the legend of the map shows. */
	legend = $state(false);
	/** Whether the drawer of the manual shows. */
	drawer = $state(false);

	readonly #menu: MenuControls;

	/** `menu` is the command menu of the code. */
	constructor(menu: MenuControls) {
		this.#menu = menu;
	}

	/** Whether the bubble of the goal shows. */
	get goal(): boolean {
		return this.under === 'goal';
	}

	/** Whether the offer of the hint shows. */
	get offer(): boolean {
		return this.under === 'offer';
	}

	/** Opens the bubble of the goal, in place of the offer, of the legend and of the drawer. */
	openGoal(): void {
		this.#menu.close();
		this.legend = false;
		this.drawer = false;
		this.under = 'goal';
	}

	/**
	 * The robot offers the hint, in place of the bubble of the goal and of the drawer, beside the
	 * legend.
	 */
	offerHint(): void {
		this.#menu.close();
		this.drawer = false;
		this.under = 'offer';
	}

	/** Opens the legend, in place of the bubble of the goal and of the drawer, beside the offer. */
	openLegend(): void {
		this.#menu.close();
		if (this.goal) this.under = undefined;
		this.drawer = false;
		this.legend = true;
	}

	/**
	 * Opens the drawer of the manual, or leaves it open, in place of the bubbles, the offer
	 * refused, beside the command menu, which stays open in the code.
	 */
	openDrawer(): void {
		this.under = undefined;
		this.legend = false;
		this.drawer = true;
	}

	/** `bubble` closes, if it shows: what closes itself says so here. */
	close(bubble: Bubble): void {
		if (bubble === 'legend') this.legend = false;
		else if (bubble === 'drawer') this.drawer = false;
		else if (this.under === bubble) this.under = undefined;
	}

	/**
	 * Opens the command menu at the cursor of the code, in place of the bubbles, the offer
	 * refused, beside the drawer; or closes it when it is open.
	 */
	toggleMenu(): void {
		this.under = undefined;
		this.legend = false;
		this.#menu.toggle();
	}

	/**
	 * A program starts: the bubbles would hide the robot, the drawer its map, and the offer is
	 * refused.
	 */
	programStarted(): void {
		this.under = undefined;
		this.legend = false;
		this.drawer = false;
	}

	/**
	 * Another level shows: the bubbles of the one before close, and the drawer, and its goal opens
	 * by itself the first time the learner opens it (`goalFirstTime`).
	 */
	levelArrived(goalFirstTime: boolean): void {
		this.under = goalFirstTime ? 'goal' : undefined;
		this.legend = false;
		this.drawer = false;
	}
}
