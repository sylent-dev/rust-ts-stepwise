//! The elements of a map, as its legend lists them (see *Map* in `specs.md`): what a map shows,
//! from its world as it starts and the goals it marks, in the order of the legend.

use super::Goals;
use crate::world::World;

/// An element of a map, as the legend lists it, in its order: each has its drawing on the sheet
/// of the world elements and its sentence in the legend.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum MapElement {
    /// A floor cell, where the robot moves.
    Floor,
    /// A wall, which the robot bumps into.
    Wall,
    /// The paint of a cell, which the brush of the robot leaves.
    Paint,
    /// A goal: a cell to paint in a color.
    GoalPaint,
    /// An item, which the robot picks up and drops.
    Item,
    /// A goal: a cell where an item should lie.
    GoalItem,
    /// The robot.
    Robot,
    /// A goal: the cell where the robot should stand.
    GoalStand,
    /// The flag of a goal not met, which the map plants on its cell once a run has ended.
    GoalMissed,
}

impl MapElement {
    /// Every element, in the order of the legend.
    pub const ALL: [Self; 9] = [
        Self::Floor,
        Self::Wall,
        Self::Paint,
        Self::GoalPaint,
        Self::Item,
        Self::GoalItem,
        Self::Robot,
        Self::GoalStand,
        Self::GoalMissed,
    ];

    /// Its name, as a level file writes it (`goal-item`): the name of its drawing.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Floor => "floor",
            Self::Wall => "wall",
            Self::Paint => "paint",
            Self::GoalPaint => "goal-paint",
            Self::Item => "item",
            Self::GoalItem => "goal-item",
            Self::Robot => "robot",
            Self::GoalStand => "goal-stand",
            Self::GoalMissed => "goal-missed",
        }
    }

    /// The element named `name`, as a level file writes it; `None` for a name of none.
    #[must_use]
    pub fn from_name(name: &str) -> Option<Self> {
        Self::ALL
            .into_iter()
            .find(|element| element.as_str() == name)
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
        MapElement::GoalMissed => goals.is_some_and(Goals::mark_cells),
    };
    MapElement::ALL
        .into_iter()
        .filter(|&element| is_shown(element))
        .collect()
}
