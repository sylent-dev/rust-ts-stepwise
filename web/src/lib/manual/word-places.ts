// The place of each word of the language in the manual (see Manual in specs.md): its entry, or
// else the part that teaches it, which each word of the column **New** of a goal and **Read the
// manual** of the command menu open. Keyed by the notions of the core, as the column writes them:
// a word added to the core is refused here until it has its place. The places are written as a
// level file writes its own, as the address of the manual writes them after `/manual/`; the tests
// check that each exists.

import type { Notion } from '#lib/core/core.ts';
import { placeOf, type ManualPlace } from './manual-link.ts';

/** The place of each word, in the order of the lists of the core. */
export const WORD_PLACES = {
	'#': 'your-first-program#comments',
	'else if': 'conditions#else-if',
	parameters: 'functions#parameters',
	'=': 'variables#changing-a-value',
	let: 'variables#let',
	if: 'conditions#if',
	else: 'conditions#else',
	while: 'loops#while',
	repeat: 'loops#repeat',
	break: 'loops#break',
	function: 'functions#function',
	return: 'functions#return',
	and: 'conditions#and-or-not',
	or: 'conditions#and-or-not',
	not: 'conditions#and-or-not',
	true: 'conditions#true-and-false',
	false: 'conditions#true-and-false',
	'forward()': 'commands#forward',
	'turn_left()': 'commands#turn_left',
	'turn_right()': 'commands#turn_right',
	'start_painting()': 'commands#start_painting',
	'stop_painting()': 'commands#stop_painting',
	'start_erasing()': 'commands#start_erasing',
	'stop_erasing()': 'commands#stop_erasing',
	'pick_up()': 'commands#pick_up',
	'drop()': 'commands#drop',
	'front_is_clear()': 'commands#front_is_clear',
	'left_is_clear()': 'commands#left_is_clear',
	'right_is_clear()': 'commands#right_is_clear',
	'here_is()': 'commands#here_is',
	'front_is()': 'commands#front_is',
	'left_is()': 'commands#left_is',
	'right_is()': 'commands#right_is',
	'item_here()': 'commands#item_here',
	'item_in_front()': 'commands#item_in_front',
	'is_carrying()': 'commands#is_carrying',
	'is_painting()': 'commands#is_painting',
	'is_erasing()': 'commands#is_erasing',
	'print()': 'commands#print',
	red: 'commands#red',
	yellow: 'commands#yellow',
	blue: 'commands#blue',
	'+': 'variables#computing',
	'-': 'variables#computing',
	'*': 'variables#computing',
	'/': 'variables#computing',
	'%': 'variables#computing',
	'==': 'conditions#comparisons',
	'!=': 'conditions#comparisons',
	'<': 'conditions#comparisons',
	'<=': 'conditions#comparisons',
	'>': 'conditions#comparisons',
	'>=': 'conditions#comparisons'
} as const satisfies Record<Notion, string>;

/** The place of the manual that teaches `word`: `loops#repeat` for `repeat`. */
export function wordPlace(word: Notion): ManualPlace {
	return placeOf(WORD_PLACES[word]);
}
