//! The levels, through the public API alone and in the order the website follows: the level
//! file read, the program checked, run one step at a time to its end, then the goals of the map
//! checked on the world the program leaves.
//!
//! - `website`: every file of `web/levels/`, its chapters, and each level solved by its solution
//!   (`solutions/<stable name>.txt`) on every map, its starting code passing none.
//! - `codes`: the codes of the levels of the website, and the guide for the teachers that lists
//!   them.
//! - `translations`: the starting codes of the other languages, each held to its level.
//! - `programs`: whole programs on the trial levels of `trial-levels/`, which are for these tests
//!   only, and what the learner sees of them.
//!
//! One test target, so that what they share (`support`) is compiled once: a module shared by two
//! targets raises `dead_code` in the one that doesn't use all of it.

mod codes;
mod programs;
mod support;
mod translations;
mod website;
