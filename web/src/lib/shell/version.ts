// Which Stepwise this is (see About Stepwise in specs.md): the version, which changes with a release
// alone, and the day the website was built, which changes with each merge. Written by the build
// (vite.config.ts).

import type { Day } from '#lib/day.ts';

declare const __STEPWISE_VERSION__: string;
declare const __BUILD_DAY__: Day;

/** The version of Stepwise, as `Cargo.toml` writes it: `0.1.0`. */
export const VERSION = __STEPWISE_VERSION__;

/** The day this website was built. */
export const BUILD_DAY = __BUILD_DAY__;
