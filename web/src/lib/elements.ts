// The drawings of the world elements, used as they are: the SVG files of the sheet of step 1, in
// `docs/mockups/world-elements/daylight/` (see World elements in docs/technical-choices.md). This
// module is the one place that knows where they live; each is the address of its file, for an
// `<img>` or an SVG `<image>`.

import eyesDim from '../../../docs/mockups/world-elements/daylight/eyes-dim.svg';
import eyesLit from '../../../docs/mockups/world-elements/daylight/eyes-lit.svg';
import floor from '../../../docs/mockups/world-elements/daylight/floor.svg';
import goalItem from '../../../docs/mockups/world-elements/daylight/goal-item.svg';
import goalMissed from '../../../docs/mockups/world-elements/daylight/goal-missed.svg';
import goalStand from '../../../docs/mockups/world-elements/daylight/goal-stand.svg';
import item from '../../../docs/mockups/world-elements/daylight/item.svg';
import itemShadow from '../../../docs/mockups/world-elements/daylight/item-shadow.svg';
import pincer from '../../../docs/mockups/world-elements/daylight/pincer.svg';
import robot from '../../../docs/mockups/world-elements/daylight/robot.svg';
import robotShadow from '../../../docs/mockups/world-elements/daylight/robot-shadow.svg';

export { default as logo } from '../../../docs/mockups/world-elements/daylight/logo.svg';
/** The robot with a graduation cap, which stands on the licence in place of a photo. */
export { default as licenceRobot } from '../../../docs/mockups/world-elements/daylight/licence-robot.svg';
export { default as logoDisappointed } from '../../../docs/mockups/world-elements/daylight/logo-disappointed.svg';

/**
 * The text of the same file, for the page itself (src/app.html), which writes the drawing in its
 * messages: an image would be one more file to load, where nothing may load.
 */
export { default as logoDisappointedDrawing } from '../../../docs/mockups/world-elements/daylight/logo-disappointed.svg?raw';

/**
 * The robot that becomes the head of the logo, as texts that a component writes in its page, so
 * that its styles and its script reach each shape, which those of an image can't: on the title
 * screen, and with its eyes lit on the success panel. Each is drawn as it ends, the logo, its
 * animation bringing each shape from the robot, whose text the title screen reads too.
 */
export { default as robotDrawing } from '../../../docs/mockups/world-elements/daylight/robot.svg?raw';
export { default as robotToLogoDrawing } from '../../../docs/mockups/world-elements/daylight/robot-to-logo.svg?raw';
export { default as robotToLogoLitDrawing } from '../../../docs/mockups/world-elements/daylight/robot-to-logo-lit.svg?raw';

/**
 * The wordmark of Sylent, the owner, which signs the title screen: the drawing of their website,
 * sylent.art, as a text, so that it takes the color of what holds it.
 */
export { default as sylentWordmarkDrawing } from '../../../docs/mockups/world-elements/daylight/sylent-wordmark.svg?raw';

/**
 * The robot in volume, for the film of its technical inspection (garage/): its parts, its eyes and
 * its engine as numbers, in place of an image, since the film shows it from every side.
 */
export { default as robotSolid } from '../../../docs/mockups/world-elements/daylight/robot-solid.json';

/**
 * The drawings that the map stacks in a cell, each a square of 64 units drawn for one cell (see
 * Look of the world in specs.md); the map draws the walls itself, from its cells (map/walls.ts). The
 * robot looks north; its eyes at the end of a run, its pincer and the item it carries are drawn over
 * it. A shadow is the shape of what casts it, which the map moves away from the sun.
 */
export const worldElements = {
	floor,
	goalItem,
	goalStand,
	goalMissed,
	item,
	itemShadow,
	robot,
	robotShadow,
	pincer,
	eyesLit,
	eyesDim
} as const;

/** The name of a drawing of the map. */
export type WorldElement = keyof typeof worldElements;
