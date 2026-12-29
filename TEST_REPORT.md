# ARCANA test report

## Reproduction

Open index.html with its sibling scripts. For the automated checks run `node test.js` and `node benchmark.js` in the project directory. The test environment used Windows, Node v24.22.3 and an AMD FX-8350 reported by Windows with four cores. Browser checks used the Codex in-app browser at 1280 × 720 and a temporary HTTP server on loopback. The server served the actual project files. The browser tests used an independent local-storage origin.

## Automated results

The baseline test suite passed, then two additional probes reproduced the unknown-clock write and the stack overflow. All final assertions passed.

| Test | Result |
| --- | --- |
| Boolean gates | All 26 binary rows for AND, OR, XOR, XNOR, NAND, NOR and NOT. Unknown inputs and controlling values checked. |
| Feedback | An inverter loop remains X. A loop forced by an unconnected AND input resolves consistently after node order reversal. |
| Timing and memory | X→1 leaves the flip-flop unchanged. A later 0→1 captures data. Counter wrap, latch conflict and recovery, shift register and RAM readback passed. |
| Modules | Independent latch instances retained different values. Six original reusable formations matched their expanded boards over ten ticks each. |
| Arithmetic | 256 pairs for Add, 1,024 ALU cases, plus 512 generated four-bit adder cases. The generated sum and carry matched integer addition for every A, B and carry-in combination. |
| Construction | Identical recipes produced identical graphs. Invalid counts, an invalid binding, an incomplete selection and overlapping symmetry copies were rejected. Expanded copies used fresh IDs. |
| Geometry and layers | Polar snapping and four route endpoints passed. Invalid cross-layer and out-of-range connections were rejected without replacing existing wires. |
| Demonstrations | Layered count reached Astral. Carry cascade produced 0 with carry 1. All 12 wheel stages were visited over 24 ticks. Reset cleared all twelve lamps. |
| Persistence | Five encoded boards round-tripped with matching signals. A legacy board gained a default ring. Unknown version, duplicate driver, missing destination and invalid ring data were rejected. |

## Browser observations

- Release checks confirmed that simultaneous Set and Reset produces a latch diagnostic and a downstream lamp diagnostic. Selecting the latch entry centered it. Turning Reset off and stepping cleared the warnings. Duplicate changed the half-adder from 6 runes and 6 wires to 12 of each. Undo restored the initial counts. The test browser intercepted Ctrl+V, so the keyboard paste shortcut remains unverified. Automated tests checked the underlying copy and ID remapping.
- The 4,000-node boundary accepted a board at the limit and rejected an additional node or definition without modifying the original graph.

- Baseline placement, dragging a wire between ports, toggling an input, rotation, undo and redo worked. The memory vault read 9 on Tidal after a step, isolation and reload. The first capture shows the old glyphs and the prominent center engraving.
- Cycle 1 introduced routing. A stale test-server allowlist initially failed to serve geometry.js and generated a routePath reference error. Updating the server and reloading corrected it. Selecting an arc retained the original signal and undo restored the route.
- Cycle 2 verified a manual half-adder seal, a 52-rune generated preview, inscription, placement and nested inspection. Expanding a stage increased the board from 7 to 17 runes. Three undos restored the original six. The constructor rejected 33 repetitions.
- Cycle 3 verified the first two exercises, XOR truth-table changes, the three-layer counter and the 101-rune wheel. A downloaded half-adder JSON file imported as a separate copy. An initial import required reload to show its new name. The retest displayed Half adder 2 immediately. The final fresh tab returned no warnings or errors.
- The final half-adder retains legible signals, though the truth table extends to the bottom of the inspector. The wheel's overview remains crowded near the two central vias. The packed adder preview has several signal crossings.

## Performance

The workload is a reversed chain with one clock and either a NOT per stage or an XOR per stage with a second clock connection. The chains have 99, 999 or 9,999 links in the sparse case and twice as many in the dense case. Each sample includes a complete simulation tick with pre- and post-sampling settles. The benchmark uses 15 warmups followed by 50 samples. The 48th sorted sample gives p95. Figures are milliseconds from individual runs.

| Nodes | Workload | Baseline p95 | Cycle 1 p95 | Final p50 | Final p95 |
| ---: | --- | ---: | ---: | ---: | ---: |
| 100 | Sparse | 0.931 | 0.700 | 0.255 | 1.239 |
| 100 | Dense | 0.933 | 1.424 | 0.324 | 1.100 |
| 1,000 | Sparse | 3.378 | 5.347 | 1.545 | 2.676 |
| 1,000 | Dense | 4.896 | 3.727 | 1.461 | 2.258 |
| 10,000 | Sparse | Stack overflow | 29.361 | 13.178 | 16.913 |
| 10,000 | Dense | Stack overflow | 33.053 | 14.598 | 17.355 |

The final sparse results met the 5 and 20 ms targets for 1,000 and 10,000 nodes. The 100-node p95 missed the 1 ms target. Earlier runs varied, including 19.935 ms at 10,000 nodes. These measurements cover the engine only. The large graphs are computational workloads, with no layout or renderer. The interactive import limit is 4,000 expanded nodes including templates.

## Review rubric

Scores are engineering judgments on a 0–10 scale. The total weights correctness and visual quality at 25% each, usability and identity at 15% each, performance and reliability at 10% each. Each cycle starts at the preceding review. The captures are in the parent outputs directory.

| Review | Logic | Visual | Usability | Identity | Performance | Reliability | Weighted / 10 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 6 | 6 | 6 | 5 | 4 | 5 | 5.55 |
| Cycle 1 | 8 | 7 | 7 | 7 | 5 | 6 | 6.95 |
| Cycle 2 | 8 | 7 | 8 | 8 | 5 | 7 | 7.35 |
| Cycle 3 | 8 | 7 | 8 | 8 | 7 | 7 | 7.55 |

The baseline had a functional editor but failed two simulator probes and used generic seals. Cycle 1 resolved the failures and added distinct motifs. The first 10k runs were still slow. Cycle 2 added real construction and nested inspection, with the exhaustive arithmetic test providing functional evidence. Its preview still has crossing wires, so the visual score stayed flat. Cycle 3 reduced large-graph timing, fixed import display and improved discovery. The 100-node timing miss and the crowded overview limit the performance and visual scores. Reliability remains limited by snapshot size and browser storage.

## Scope of verification

The visual comparisons used before.jpg, cycle-1.jpg, cycle-2.jpg, nested.jpg, grimoire.jpg, cascade.jpg, wheel.jpg and after.jpg. I did not measure browser FPS, draw calls, GPU memory or sustained memory use. I did not test a clean Windows installation, other browsers, touch hardware, a screen reader or the file URL directly. The in-app browser restricts file URL automation. There is no native executable. The offline package contains the HTML app and assets.

