# ARCANA development record

## Final release

- Added a clickable count for unknown signals, including paths through nested formations. The inspector identifies disconnected inputs and explains their default value.
- Applied the 4,000-rune and 12-level bounds before placement, duplication, expansion or inscription. Added a Duplicate action for groups and reused the same ID remapping as clipboard paste.
- Published the static app from the root of the main branch on GitHub Pages. The offline ZIP uses the same files. Browser-local project data stays on its original browser and origin.

## Baseline

The Git tag `arcana-baseline` points to 51a8789. The portable baseline bundle preserves that history. The application already ran directly in a browser using HTML, CSS, SVG and plain JavaScript. It had a three-layer editor, a tick simulator, local storage, JSON import and export, manual grouping, a programmable outer ring and six reusable examples.

The main engineering problems were a recursive evaluator, implicit changes at formation boundaries, indistinguishable module glyphs and a flat text view of nested wiring. The research described a native engine as a possible long-term architecture. The existing browser stack supported the required workflows and allowed the same algorithms to run under Node for tests. I retained it.

## Cycle 1 — Simulation and reading the board

- Replaced recursive gate evaluation with an iterative work queue. A graph settles from unknowns. A gate whose output becomes known schedules its dependants. A controlling zero on AND or a controlling one on OR can resolve a loop. Unresolved loops stay unknown.
- Storage samples settled inputs as a group before a second settle. A clock must transition from known zero to known one. Unknown reset and write controls now propagate uncertainty. Invalid endpoints and direct cross-layer connections fail before altering the wire list.
- Added screen-distance polar snapping to placement and movement. A connection inspector offers automatic, curved, circular and radial paths. The geometry helper receives endpoints and returns an SVG path without modifying the circuit.
- Reworked the board into navy, gold and signal cyan. Converging lines denote AND, paired curves denote OR, separated curves denote XOR and crescents denote inversion. Memory uses linked circles. Timing uses radial marks. The review caught an XNOR symbol lookup error and the follow-up fixed it.
- Added keyboard selection and toggling for runes. Cancelled moves restore the original positions. A map indexes the nodes for wire rendering.

## Cycle 2 — Rune construction

- A selection can expose individual inputs and lamps. Unexposed inputs become constants and unexposed lamps stay internal. Sealing rejects missing sources and disconnected lamps.
- The constructor combines Seed, Echo, Bind and Align in a separate design-time dialog. It supports a linear or circular chain with configurable binding ports. The packed full-adder recipe uses Split, four independent full adders and Bus to produce a four-bit sum and carry.
- Seal validates a detached graph and draws an animated diagram. Inscribe stores its definition on the active board as a single undoable change. Placement is a separate edit. Pattern definitions use deep copies and contain no executable user code.
- Reusable glyphs show a small circle of internal operation motifs and external port marks. The nested viewer supports navigation into a child, returning to the parent, reading signals and expanding an editable copy.
- Added select-all and rotational duplication. Each copy receives fresh IDs and only internal wires. Collision checks run before committing the copies.

## Cycle 3 — Learning, demonstrations and performance

- Added a grimoire with interactive gate truth tables, an entry for each primitive and formation, and six independent practice circuits followed by a guided construction exercise.
- Added a three-plane counter, Carry cascade and a 101-rune Astral wheel. The wheel records visits with latches and drives the main ring. A test caught a mismatch between the current stage and the remembered stage. Combining those signals with OR corrected the record.
- Added a compact overview rendering path. The editor omits glow, animated traces and detailed sockets at low magnification. A high-contrast setting removes glow at any scale. Motion preferences suppress the inscription animation.
- Cached adjacency in a WeakMap outside serialized data. The simulator still computes actual values on each pass. Rendering, SVG animation and zoom never advance the clock.
- Moved validation and export into storage.js. Versioned exports omit computed signals. Old unversioned boards migrate on load. Import checks IDs, ports, layers, bounds, duplicates and nested structures. A browser test exposed a delayed menu update after import. Saving before rebuilding the project selector fixed it.
- Added the test and benchmark reports, updated the guide and preserved browser captures. Remaining limitations and next steps are tracked in IMPROVEMENT_BACKLOG.md.

