// What the drawings of the licence are made of, which a canvas doesn't find by itself: the colors
// of the design tokens, the font, once it has loaded, and the drawings of the robot.

import { licenceRobot, logo } from '#lib/elements.ts';

/**
 * The colors of the card and of its sheet, by what they are for: paper, the same in both themes (see
 * Shared by both themes in docs/design-system.md).
 */
export interface CardColors {
	/** The texts, and the band of the title. */
	readonly ink: string;
	/** The card itself, and the texts of its title. */
	readonly card: string;
	/** The labels. */
	readonly weak: string;
	/** The dotted line to write a name on. */
	readonly line: string;
	/** The words that the learner drives with, and the paper of their photo. */
	readonly chip: string;
	/** The band of the two lines for the machines. */
	readonly band: string;
	/** The letters of the chips, and the ribbon. */
	readonly accent: string;
	/** The shadow of the card on the sheet. */
	readonly shadow: string;
	/** The floor of the game around the card, and the paint that crosses it. */
	readonly floor: string;
	readonly paint: string;
}

/** What the drawings are made of. */
export interface CardParts {
	/** The font of every text, the one of the name of Stepwise. */
	readonly font: string;
	readonly colors: CardColors;
	/** The head of the logo. */
	readonly logo: HTMLImageElement;
	/** The robot with its graduation cap, in place of a photo. */
	readonly robot: HTMLImageElement;
}

/** Loads what the drawings are made of; fails when a drawing can't load or a token is missing. */
export async function loadCardParts(): Promise<CardParts> {
	const font = readToken(getComputedStyle(document.documentElement), '--font-name');
	const colors = cardColors();
	const [logoImage, robotImage] = await Promise.all([
		loadDrawing(logo),
		loadDrawing(licenceRobot),
		// One file holds every weight. A font that can't load leaves its place to the next one, as
		// everywhere on the page.
		document.fonts.load(`1em ${font}`).catch(() => [])
	]);
	return { font, colors, logo: logoImage, robot: robotImage };
}

/**
 * The value of a design token. One that is missing is an error: a canvas would ignore its empty
 * value, and draw with the color before it.
 */
function readToken(styles: CSSStyleDeclaration, name: `--${string}`): string {
	const value = styles.getPropertyValue(name).trim();
	if (value === '') throw new Error(`licence: no design token ${name}`);
	return value;
}

/** The colors of the card, as the design tokens give them. */
export function cardColors(): CardColors {
	const styles = getComputedStyle(document.documentElement);
	return {
		ink: readToken(styles, '--world-ink'),
		card: readToken(styles, '--licence-card'),
		weak: readToken(styles, '--licence-weak'),
		line: readToken(styles, '--licence-line'),
		chip: readToken(styles, '--licence-chip'),
		band: readToken(styles, '--licence-band'),
		accent: readToken(styles, '--accent'),
		shadow: readToken(styles, '--licence-shadow'),
		floor: readToken(styles, '--floor'),
		paint: readToken(styles, '--paint-yellow')
	};
}

/** The drawing of an address, once it can be drawn. */
async function loadDrawing(address: string): Promise<HTMLImageElement> {
	const image = new Image();
	image.src = address;
	await image.decode();
	return image;
}
