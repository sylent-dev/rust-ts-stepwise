// What the success panel of a level says (see Level screen in specs.md): the level done, its maps,
// the lines and the steps of the code that passed it, the words of the language that this code
// uses, and the next level.

import { classifyLine, type Notion, usedWords } from '#lib/core/core.ts';
import { STRETCH_CLASSES } from '#lib/editor/code-colors.ts';
import type { LevelsDone } from '#lib/progress/progress.ts';

/** The level done, as the panel names it. */
export interface DoneLevel {
	/** Its number, in the title of the panel. */
	readonly number: number;
	/** Its title. */
	readonly title: string;
	/** How many maps it has: a level of several says them, and its steps on the last map. */
	readonly maps: number;
	/**
	 * The next level, as a sentence names it (`19. Two squares`): **Next level** leads there; none
	 * after the last level of the game, where **All levels** is the main button.
	 */
	readonly next: string | undefined;
	/** Whether the main button leads to the licence, as `leadsToLicence` says. */
	readonly licence: boolean;
}

/**
 * Whether the panel of the level numbered `number` leads to the robot driving licence (see Robot
 * driving licence in specs.md): once every level is done, `after` the run, when this level is the
 * one that has just completed them, `before` it, or the last one.
 */
export function leadsToLicence(before: LevelsDone, after: LevelsDone, number: number): boolean {
	const completed = before.done < after.done;
	return after.done === after.total && (completed || number === after.total);
}

/** What the success panel says. */
export interface Success extends DoneLevel {
	/** The lines of the code that passed the level, which hold code. */
	readonly lines: number;
	/** The steps of the run that made the level done. */
	readonly steps: number;
	/** The words of the language that the code uses, each once, in the order it first writes them. */
	readonly used: readonly Notion[];
}

/**
 * What the success panel says of `level`, done by `code` in a run of `steps` steps. Give it the
 * code that passed: the checks have taken it.
 */
export function successOf(level: DoneLevel, code: string, steps: number): Success {
	return { ...level, lines: codeLines(code), steps, used: usedWords(code) ?? [] };
}

/**
 * The lines of `code` that hold code, as the core reads them: neither a blank line nor a line of
 * a comment alone, so that commenting or airing a program never makes it longer. A line of code
 * with a comment at its end counts, and so do the locked lines, which the program runs too.
 */
export function codeLines(code: string): number {
	return code
		.split('\n')
		.filter((line) => classifyLine(line).some(({ kind }) => kind !== 'comment')).length;
}

/**
 * The class of the color of a word of the language that the panel lists (`styles/code.css`), as
 * the editor colors the start of it: a keyword, a built-in function with its parentheses, a value
 * (`true`, a color); none for a sign or `parameters`, which keep the color of the text.
 */
export function wordColor(word: string): string | undefined {
	const first = classifyLine(word)[0];
	return first && STRETCH_CLASSES[first.kind];
}
