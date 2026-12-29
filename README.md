# ARCANA

[Launch ARCANA on GitHub Pages](https://iowneulegitcomp.github.io/arcana/)

A browser-based runic circuit sandbox. Keep all the JavaScript and CSS files beside `index.html` and open it in a modern browser. The app runs offline without a build step or runtime dependencies. Refresh an existing tab after updating. Browser storage is specific to the browser and origin. Export your work before moving the files.

## Discover a rune

Open **Grimoire** for descriptions, ports, timing and live truth tables. **Exercises** provides separate practice circuits. Try the AND gate, half adder, full adder, latch and layered counter. The final exercise opens the constructor. You can skip directly to any exercise.

Open **Examples → Carry cascade** to see the generated adder. Select Word sum, then **View formation**. Click a stage to explore a full adder. **Parent** goes back. **Expand a copy** places an independent editable circuit to the right of your board.

**Layered counter** passes its clock and result across three planes. **Astral wheel** has 101 runes and 136 wires. Run it to visit twelve sectors. Each sector records its visit in a latch. Toggle a gold outer input to disable that sector. Turn Reset on and step to clear the record. Zoom in to see captions and sockets.

## Construct a four-bit adder

1. Choose **Construct rune**. Start with the Full adder seed, Echo 4, Circle alignment and Carry bound to Carry in. Leave **Pack 4-bit words** checked.
2. Choose **Seal** to validate the design and preview its connections. Give it a unique name and choose **Inscribe**. Click the board to place it.
3. Connect two Constants to A and B and an Input to Carry in. Connect Lamps to Sum and Carry. Try 9 + 7 with the carry input off. The low word is 0 and the outgoing carry is 1. Turn Carry in on and the low word becomes 1.

Other seeds use the selected output of each stage to feed the chosen input of the next. Remaining inputs are shared. The final stage supplies the outputs. Echo accepts 1–32 copies. A blueprint can nest up to 12 levels and contain at most 4,000 expanded runes. The constructor works on a detached copy and ordinary simulation never modifies its structure.

## Try the half adder

Click A and B to change the inputs. Sum is the XOR of the two inputs and Carry is their AND. Select XOR to see the highlighted truth table row. The circuit menu also includes a full adder, an AND gate, an SR latch, a 4-bit counter and a blank board.

## Main ring

The outer ring has 12 marks by default. Set **Marks** to any whole number from 1 to 96. The first mark is at the top and the rest are spaced evenly clockwise.

- Click a mark to toggle its light. With keyboard focus on a mark, press Enter or Space.
- **Next mark** lights the next position clockwise. After the last one, the next advance clears the sequence.
- Check **Advance on tick** to advance with **Step** or **Run**. The sequence repeats. **Clear** stops it and clears manual lights. **Reset** returns the sequence to the beginning and clears circuit memory.
- Try **Examples → Ring counter** to see a circuit drive the marks. The **Ring** rune lights the first *Count* marks, starting *Offset* positions clockwise from the top. For example, a count of 3 and an offset of 11 on a 12-mark ring light marks 12, 1 and 2.

Manual lights, the sequence and circuit signals combine. A mark stays lit while any of these sources is active. The ring settings travel with each saved circuit and JSON export.

## Six playable formations

Choose **Examples** and open a circuit to see its wiring and an experiment in the inspector. The app saves each board locally. **Start fresh** restores the original example. Undo restores the previous board.

| Formation | Experiment |
| --- | --- |
| Three-key lock | Set A, B and C to 1, 0 and 1. The Unlocked lamp turns gold. |
| Parity alarm | Toggle one bit to trigger the alarm. Toggle another to clear it. |
| Shift register | Step once, turn Data off and run. The single 1 moves from Q0 to Q3, then disappears. |
| Rune sequencer | Run to cycle through four lamps. Turn Hold on to pause the sequence. |
| Memory vault | Step to write 9 to address 0. Turn Write off, switch to address 1 and back to see 9 again. |
| Four-mode ALU | Select A or B to edit the operands. Mode 1 and Mode 0 select sum (00), equality (01), greater-than (10) or sum plus one (11). The Sum carry lamp always shows overflow from A + B. |

The **Formations** section of the library contains compact versions of all six circuits. Connect a Clock to the clock port of each timed formation. For the ALU and vault, connect a Constant, Bus or another word source to each data port. The vault accepts addresses 0–15 when you supply a 4-bit word.

## Larger projects to build

- **Timed combination lock** — Feed the lock into an AND gate with a counter comparison. Open only when the code is correct and the count is below a time limit.
- **Pattern recorder** — Connect a counter to RAM's address and a Bus to its data. Write a pattern, turn Write off, reset only the counter and read the stored words through Split and four lamps.
- **Four-step puzzle** — Use the sequencer to select a different key at each stage. Compare the selected input with the expected value and use a latch to remember any mistake.
- **Error-checking link** — Transmit four data bits and a parity bit. Recompute parity on the receiving side and use XOR to flag a mismatch. A single flipped bit triggers the alarm.
- **8-bit adder** — Add the low and high nibbles separately. Feed the low carry into a third Add with the high sum. OR the two high carry outputs for overflow.
- **Running total** — Feed a Register into Add with a second operand and return the sum to the Register. Every rising edge adds the operand modulo 16.
- **Tiny programmable calculator** — Use a counter to address RAM instructions. Split each word into two ALU mode bits and two operand bits. Store each result in a register for the next instruction.

## Build a circuit

- Click a library rune and then click the board, or drag it into place. Placement snaps to a grid or to nearby rings.
- Drag from an output diamond to an input circle. You can also click the two ports in succession. A new wire replaces the input's previous driver. Crossings are independent.
- Select a wire to choose Auto, Curve, Arc or Radial. Arc follows a concentric circle and Radial passes through the center. These choices affect only geometry.
- Use Ctrl+A to select visible runes. Duplicate copies a selection to the right of the board. Choose Opposite or Fourfold in the group inspector to copy an arrangement around the center. Only internal connections are copied. Overlaps cancel the operation.
- When a signal is unknown, click the count in the footer. Choose a diagnostic to center the affected rune. The inspector lists unconnected inputs and their default value.
- Use the question mark to enable high contrast without glow. Press Enter or Space on a focused rune to select it or toggle an input.
- Drag runes to move them. Drag a rectangle on empty space or Shift-click to select several. Press R to rotate or Delete to remove. Ctrl+C and Ctrl+V copy and paste a selection with its internal connections. Ctrl+Z and Ctrl+Y undo and redo edits.
- Scroll to zoom. Use the hand tool or middle mouse button to pan. Click the zoom percentage to fit the circuit. The overview appears when a circuit extends beyond the viewport.
- Select a layer to place runes there. A Via receives a signal on its own layer and sends it to the layer selected in its inspector. Isolation changes visibility only.

## Reusable formations

Select a circuit including its sources and output lamps. Choose **Save formation**. Expose one to four Inputs and one to four Lamps. Unchecked inputs become constants and unchecked lamps remain internal. Choose **Seal**, review the diagram, name it and choose **Inscribe**. The Input and Lamp labels become port names in creation order. Each copy owns its memory and a snapshot of the selected circuit. New seals belong to the current board. Export the board to share its definitions.

## Simulation

Combinational signals update immediately. Step advances one tick. Run advances twice a second. Each clock alternates between 0 and 1. All storage runes sample the same settled signals before the simulator calculates the new outputs. Reset clears storage and returns the clock to tick zero. The inspector displays up to 16 recent tick samples since the last edit.

- Gold means a nonzero value, cyan means zero and red X means unknown. Unconnected inputs read zero. Boolean gates treat nonzero words as true.
- An AND with a zero input resolves to zero even when another input is unknown. An OR with a high input resolves to one. Combinational loops settle from X. Unresolved values remain X. A rising edge requires a known 0 followed by a known 1.
- The SR latch holds its value when both controls are low. Simultaneous Set and Reset produce X until a valid set or reset. Flip-flops and registers capture on rising edges. The counter wraps from 15 to 0 and samples Reset on each tick.
- Words are unsigned, with four bits. Add outputs the low four bits and a separate carry. Bus and Split use least significant bit first. RAM has 16 words, reads by address and writes on a rising edge while Write is high.

## Saving and testing

Each example has its own browser-local save. Export downloads a JSON snapshot with current memory and formation definitions. Import opens a separate copy. Use Export to move between browsers or keep a backup.

Run `node test.js` with Node.js 18 or later to check the simulator. Run `node benchmark.js` to measure the sparse and dense workloads. See [TEST_REPORT.md](TEST_REPORT.md) and [IMPROVEMENT_BACKLOG.md](IMPROVEMENT_BACKLOG.md) for results and remaining limitations.
