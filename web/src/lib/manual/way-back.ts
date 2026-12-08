// Where the button at the bottom of the column of the manual leads (see Manual in specs.md): back
// to the level, or the sandbox, of the tab that opened the manual in a tab of its own, which it
// closes; or to the home screen, in the same tab. The tab that opened it is read as it is now: a
// learner who went on to another level there goes back to that level.

import type { match } from '$app/paths';
import { levelAt, type LevelEntry } from '#lib/levels/levels.ts';

/** A page of the website, as SvelteKit matches an address (`match` of `$app/paths`). */
export type MatchedPage = Awaited<ReturnType<typeof match>>;

/** Where the manual leads back to. */
export type WayBack =
	/** The level of the tab that opened the manual. */
	| { readonly to: 'level'; readonly level: LevelEntry }
	/** The sandbox, in the tab that opened the manual. */
	| { readonly to: 'sandbox' }
	/**
	 * The home screen: in the same tab, or by closing the manual when another page of Stepwise
	 * opened it, so that the learner never has two tabs of Stepwise.
	 */
	| { readonly to: 'home'; readonly closes: boolean };

/**
 * Where the manual leads back to, from the page of the tab that opened it among `levels`.
 * `opener` is nothing when no tab opened it, `null` when that tab shows no page of Stepwise; a
 * level that the website doesn't have leads to the home screen.
 */
export function wayBack(opener: MatchedPage | undefined, levels: readonly LevelEntry[]): WayBack {
	if (!opener) return { to: 'home', closes: false };
	if (opener.id === '/levels/[number]') {
		const level = levelAt(levels, opener.params.number);
		return level ? { to: 'level', level } : { to: 'home', closes: true };
	}
	if (opener.id === '/sandbox') return { to: 'sandbox' };
	return { to: 'home', closes: true };
}

/** Whether the way back closes the tab of the manual, rather than leading on in it. */
export function closesTab(way: WayBack): boolean {
	return way.to !== 'home' || way.closes;
}

/** An address that the way back leads to, as what follows the root of the website. */
export type WayBackPath = 'levels' | `levels/${string}` | 'sandbox';

/**
 * The address that the way back leads to: in the tab of the manual when it doesn't close it, or
 * when the browser refuses to close it.
 */
export function wayBackPath(way: WayBack): WayBackPath {
	switch (way.to) {
		case 'level':
			return `levels/${String(way.level.number)}`;
		case 'sandbox':
			return 'sandbox';
		case 'home':
			return 'levels';
	}
}

/**
 * The address of the page shown in the tab that opened this one; nothing when no tab opened it,
 * when that tab has gone, or when it shows another website, which the browser keeps out of reach.
 */
export function openerAddress(): string | undefined {
	try {
		const opener: unknown = window.opener;
		if (typeof opener !== 'object' || opener === null || !('location' in opener)) return undefined;
		const location: unknown = opener.location;
		if (typeof location !== 'object' || location === null || !('href' in location)) {
			return undefined;
		}
		return typeof location.href === 'string' ? location.href : undefined;
	} catch {
		// Another website: the browser refuses to tell its address.
		return undefined;
	}
}
