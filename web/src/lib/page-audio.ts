// The audio of the page (see Sounds and Music in specs.md): one audio context for the sounds of a
// run and for the music, made by the first of them that plays, since a page that plays nothing
// opens no audio of the system; and whether the browser lets the page play yet.

let context: AudioContext | undefined;

/**
 * The audio context of the page, made at the first call; none where the browser has none, or
 * refuses to make one, where the page goes on without sound.
 */
export function pageAudio(): AudioContext | undefined {
	context ??= browserContext();
	return context;
}

/**
 * Whether the browser lets the page play now: once the learner has clicked or pressed a key on it,
 * or before, where the browser says so (Firefox, for a website allowed to play by the learner). A
 * context made before would only sleep, with a warning in the console. A browser that can't tell,
 * as Safari before 16.4, is let make it: at worst, its context sleeps until the first press.
 */
export function audioAllowed(): boolean {
	if (tellsItsPolicy(navigator) && navigator.getAutoplayPolicy('audiocontext') === 'allowed') {
		return true;
	}
	return !('userActivation' in navigator) || navigator.userActivation.hasBeenActive;
}

/** What a browser says of the right of a page to play, which the types of a browser don't know. */
interface AutoplayPolicy {
	getAutoplayPolicy(type: 'audiocontext'): string;
}

/** Whether the browser says if a page may play: not every browser does. */
function tellsItsPolicy(value: Navigator): value is Navigator & AutoplayPolicy {
	return 'getAutoplayPolicy' in value && typeof value.getAutoplayPolicy === 'function';
}

/**
 * The audio context of the browser; none where the browser has none, or refuses to make one.
 */
function browserContext(): AudioContext | undefined {
	// The types of a browser say that `AudioContext` is always there: it isn't in a test, which
	// Node runs.
	if (!('AudioContext' in globalThis)) return undefined;
	try {
		return new AudioContext();
	} catch {
		return undefined;
	}
}
