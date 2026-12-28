# ARCANA

A browser-based runic circuit sandbox. Open `index.html` in a modern browser. The app runs offline without a build step or runtime dependencies.

## Try the half adder

Click A and B to change the inputs. Sum is the XOR of the two inputs and Carry is their AND. Select XOR to see the highlighted truth table row. The circuit menu also includes a full adder, an AND gate, an SR latch, a 4-bit counter and a blank board.

## Build a circuit

- Click a library rune and then click the board, or drag it into place. Placement snaps to a grid or to nearby rings.
- Drag from an output diamond to an input circle. You can also click the two ports in succession. A new wire replaces the input's previous driver. Crossings are independent.
- Drag runes to move them. Drag a rectangle on empty space or Shift-click to select several. Press R to rotate or Delete to remove. Ctrl+C and Ctrl+V copy and paste a selection with its internal connections. Ctrl+Z and Ctrl+Y undo and redo edits.
- Scroll to zoom. Use the hand tool or middle mouse button to pan. Click the zoom percentage to fit the circuit. The overview appears when a circuit extends beyond the viewport.
- Select a layer to place runes there. A Via receives a signal on its own layer and sends it to the layer selected in its inspector. Isolation changes visibility only.

## Reusable formations

Select a circuit with one to four Input runes and one to four Lamps. Choose **Save formation** and give it a name. The Input and Lamp labels become the input and output names, in creation order. Place copies from the library. Each copy owns its memory and a snapshot of the selected circuit. Nesting uses snapshots, so a formation cannot recursively refer to itself. **View formation** lists internal values and wiring.

## Simulation

Combinational signals update immediately. Step advances one tick. Run advances twice a second. Each clock alternates between 0 and 1. All storage runes sample the same settled signals before the simulator calculates the new outputs. Reset clears storage and returns the clock to tick zero. The inspector displays up to 16 recent tick samples since the last edit.

- Gold means a nonzero value, cyan means zero and red X means unknown. Unconnected inputs read zero. Boolean gates treat nonzero words as true.
- An AND with a zero input resolves to zero even when another input is unknown. An OR with a high input resolves to one. Combinational feedback encountered during evaluation produces X on the returning path. Use a storage rune for feedback with a defined starting value.
- The SR latch holds its value when both controls are low. Simultaneous Set and Reset produce X until a valid set or reset. Flip-flops and registers capture on rising edges. The counter wraps from 15 to 0 and samples Reset on each tick.
- Words are unsigned, with four bits. Add outputs the low four bits and a separate carry. Bus and Split use least significant bit first. RAM has 16 words, reads by address and writes on a rising edge while Write is high.

## Saving and testing

Each example has its own browser-local save. Export downloads a JSON snapshot with current memory and formation definitions. Import opens a separate copy. Use Export to move between browsers or keep a backup.

Run `node test.js` with Node.js 18 or later to check the simulator.
