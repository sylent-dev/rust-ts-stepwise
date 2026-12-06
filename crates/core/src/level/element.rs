//! The elements of a map, as its legend lists them (see *Map* in `specs.md`): what a map shows,
//! from its world as it starts and the goals it marks, in the order of the legend.

use super::Goals;
use crate::word_enum::word_enum;
use crate::world::World;

word_enum! {
    /// An element of a map, as the legend lists it, in its order, each with its drawing and its
    /// sentence there. It is written by its name in a level file (`goal-item`): the name of its
    /// drawing on the sheet of the world elements, or of the paint, which the map draws itself.
    #[derive(PartialOrd, Ord)]
    pub enum MapElement {
        /// A floor cell, where the robot moves.
        Floor => "floor",
        /// A wall, which the robot bumps into.
        Wall => "wall",
        /// The paint of a cell, which the brush of the robot leaves.
        Paint => "paint",
        /// A goal: a cell to paint in a color.
        GoalPaint => "goal-paint",
        /// An item, which the robot picks up and drops.
        Item => "item",
        /// A goal: a cell where an item should lie.
        GoalItem => "goal-item",
        /// The robot.
        Robot => "robot",
        /// A goal: the cell where the robot should stand.
        GoalStand => "goal-stand",
        /// The flag of a goal not met, which the map plants on its cell once a run has ended.
        GoalMissed => "goal-missed",
    }
}

/// The elements that `world` shows with `goals`, none in the sandbox, each once, in the order of
/// the legend. The paint is there wherever the robot paints, on a map with a paint goal, even
/// before any lies on the map; an item wherever the robot carries one; the flag of a goal not met
/// on a map with a goal that has a cell, the others having no cell to plant it on.
pub(super) fn shown(world: &World, goals: Option<&Goals>) -> Vec<MapElement> {
    let map = world.map();
    let paint_goal = goals.is_some_and(|goals| !goals.paint_cells().is_empty());
    let is_shown = |element| match element {
        MapElement::Floor => map.points().any(|at| map.is_floor(at)),
        MapElement::Wall => map.points().any(|at| !map.is_floor(at)),
        MapElement::Paint => paint_goal || map.points().any(|at| map.paint(at).is_some()),
        MapElement::GoalPaint => paint_goal,
        MapElement::Item => world.robot().is_carrying() || map.points().any(|at| map.has_item(at)),
        MapElement::GoalItem => goals.is_some_and(|goals| !goals.items_at().is_empty()),
        MapElement::Robot => true,
        MapElement::GoalStand => goals.is_some_and(|goals| goals.robot_at().is_some()),
        MapElement::GoalMissed => goals.is_some_and(Goals::has_a_cell),
    };
    MapElement::ALL
        .into_iter()
        .filter(|&element| is_shown(element))
        .collect()
}
