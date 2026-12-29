# ARCANA review backlog

Priority reflects risk to a user's circuit, followed by ease of construction and discovery. Baseline is the tagged revision `arcana-baseline`. See TEST_REPORT.md for the measurements and the review scores.

| Priority | Finding and evidence | Acceptance criterion | Status |
| --- | --- | --- | --- |
| P0 | An X followed by 1 wrote a flip-flop. A reversed 10,000-node chain overflowed the stack. | Known 0→1 edges only. Both 10k workloads finish and feedback resolves independently of order. | Cycle 1 |
| P0 | A selected subset can silently drop a signal from outside the selection. | Reject cut wires when sealing. Show the interface before committing. | Cycle 2 |
| P1 | All custom runes have the same glyph. The inspector shows a text list instead of the live inner circuit. | The seal reflects its ports and operations. Inspect nested levels and expand a copy. | Cycle 2 |
| P1 | No constructor, only manual grouping. | Generate a carry chain deterministically and pass all 512 input combinations. Reject invalid repeat counts before changing the board. | Cycle 2 |
| P1 | The baseline repeats a dark circle around every glyph and its clock scale competes with the wiring. | Distinct operation motifs, legible ports and labels, clearer hierarchy at normal and reduced scale. | Cycle 1 |
| P1 | The editor redraws every node during drag and searches the entire graph for each wire. | Index nodes, reduce drawing at overview scale and compare timings on large examples. | Cycle 3 |
| P1 | The existing library relies on hover help. | Find a rune, learn its ports and test a logic rule without modifying the board. | Cycle 3 |
| P2 | The only route is a horizontal Bézier, even after rotation. | Offer polar and radial routes, keep ports intact and support undo. | Cycle 1 |
| P2 | The baseline examples are mostly small. | Provide a multilayer counter, nested arithmetic and a functional symmetrical network of about 100 elements. | Cycle 3 |

## Remaining work

| Priority | Evidence and limitation | Proposed solution and acceptance criterion |
| --- | --- | --- |
| P1 | The browser stores all project snapshots together. Large projects can exceed the storage quota. | Store individual projects transactionally with a recovery copy. Simulate a failed write and reopen the last good board. |
| P1 | The 101-rune wheel and packed adder still have crowded crossings. The current polar router uses geometric heuristics. | Add obstacle-aware route selection and visible crossing bridges. Verify that routes avoid unrelated nodes and preserve every endpoint. |
| P1 | The engine handles 10,000 nodes in benchmarks. The editor limits boards to 4,000 expanded nodes, including definitions. | Profile the viewport and undo history before increasing limits. Measure frame time, memory and interaction latency at 1k and 10k. |
| P2 | The 100-node sparse p95 was 1.239 ms against a 1 ms target. | Profile allocation and queue reuse. Repeat across several runs and report variance. |
| P2 | Constructor binding uses the existing bit and word rules. It has no separate width checker or arbitrary pattern graph. | Add explicit port widths and reject incompatible bindings before preview. Verify that old boards preserve their coercion rules. |
| P2 | The keyboard supports selection and toggles. Wiring is pointer-based. | Add keyboard connection editing and validate the full workflow with a screen reader. |
| P2 | The app has three fixed routing planes. Nested copies expand into independent boards within the current workspace. | Add editable layer visibility and allow users to publish an expanded copy as a standalone project. |

The release uses a bounded design-time constructor. Runtime graph rewriting, a native executable and a 10,000-node visual editor remain outside this release. The recommended next cycle starts with storage recovery and routing, followed by measured browser performance.

