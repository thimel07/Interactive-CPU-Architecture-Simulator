INTERACTIVE CPU ARCHITECTURE SIMULATOR
=======================================

Technology:
- HTML
- CSS
- JavaScript

No GCC, Emscripten, database, or backend is required.

HOW TO RUN:
1. Extract the ZIP file.
2. Open the extracted folder.
3. Double-click index.html to open it in Chrome, Edge, or Firefox.
   (Recommended: use VS Code Live Server, but it is not required.)
4. Click Step to execute one instruction at a time.
5. Click Run Program to execute all instructions automatically.
6. Click Reset to clear the registers and memory and reload the program.

SUPPORTED INSTRUCTIONS:
1. LOAD R1, 10       -> Put immediate value 10 into R1.
2. MOV R1, R2        -> Copy the value of R2 into R1.
3. ADD R3, R1, R2    -> R3 = R1 + R2.
4. SUB R3, R1, R2    -> R3 = R1 - R2.
5. AND R3, R1, R2    -> Bitwise AND.
6. OR R3, R1, R2     -> Bitwise OR.
7. XOR R3, R1, R2    -> Bitwise XOR.
8. NOT R3, R1        -> Bitwise NOT.
9. STORE R1, 100     -> Store R1 value at memory address 100.
10. LOADM R1, 100    -> Load value from memory address 100 into R1.

CPU MODEL:
- 8 general-purpose registers: R0 to R7
- 256 memory locations: address 0 to 255
- Program Counter (PC)
- Instruction cycle display: Fetch, Decode, Execute, Store
- ALU operation monitor
- Execution log

NOTES:
- This is an educational software simulation, not a physical CPU emulator.
- Arithmetic uses JavaScript number/bitwise behavior. Bitwise logical operations use signed 32-bit integer operations.
- The instruction set is intentionally small and suitable for a beginner-level Computer Architecture project.
