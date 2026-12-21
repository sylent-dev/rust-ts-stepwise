// What the tests of the levels and of their texts share: the lines that the editor finds too long
// in a starting code, and the chapters that a translation doesn't translate yet. Used by the tests
// alone; the core must be loaded first (`loadTestCore`).

import { Text } from '@codemirror/state';
import { chapters } from '#lib/core/core.ts';
import { levelFile } from '#lib/core/test-support.ts';
import { underlinesOf } from '#lib/editor/checks.ts';
import { explainByCode } from '#lib/editor/test-support.ts';
import type { Language } from '#lib/i18n.ts';
import { CHAPTERS, LEVEL_PARTS, levelMessage, OPTIONAL_LEVEL_PARTS } from './levels.ts';

/**
 * The lines of a starting code that the editor underlines as too long: a level never asks the
 * learner for what the editor advises against.
 */
export function linesTooLong(code: string): string[] {
	const document = Text.of(code.split('\n'));
	return underlinesOf(document, explainByCode)
		.filter(({ kind }) => kind === 'long-line')
		.map(({ from }) => document.lineAt(from).text);
}

/**
 * The chapters whose goals, hints and starting codes a language doesn't translate yet, by
 * language: the tests of a whole translation spare them, and English stands in for them. Step
 * 31c2 of roadmap.md, which translates them in French, removes this list. The titles of their
 * levels, and their own, are translated.
 */
const CHAPTERS_STILL_IN_ENGLISH: Readonly<Partial<Record<Language, readonly string[]>>> = {
	fr: ['remember', 'calculate', 'functions', 'challenges']
};

/**
 * The stable names of the levels of the chapters that `language` doesn't translate yet, in the
 * order of the game: none for English, nor for a language that translates every chapter.
 */
export function levelsStillInEnglish(language: Language): string[] {
	const still = CHAPTERS_STILL_IN_ENGLISH[language] ?? [];
	return chapters(levelFile(CHAPTERS))
		.filter(({ name }) => still.includes(name))
		.flatMap(({ levels }) => levels);
}

/**
 * The messages that `language` doesn't translate yet, which English stands in for: the goals and
 * the hints of the levels of the chapters that it leaves in English (`levelsStillInEnglish`), the
 * titles being translated.
 */
export function messagesStillInEnglish(language: Language): ReadonlySet<string> {
	const parts = [...LEVEL_PARTS, ...OPTIONAL_LEVEL_PARTS].filter((part) => part !== 'title');
	return new Set(
		levelsStillInEnglish(language).flatMap((name) => parts.map((part) => levelMessage(name, part)))
	);
}
