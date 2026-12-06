// The names of the edits that the screen asks of the editor (see edits.ts), without the editor:
// the commands of the level screen read them, and so does the home screen, through the keys of
// those commands, which would otherwise load CodeMirror for five names.

/** The edits, in the order of their menu. */
export const EDITS = ['undo', 'redo', 'comment-lines', 'move-line-up', 'move-line-down'] as const;

/** An edit that the screen asks of the editor. */
export type Edit = (typeof EDITS)[number];
