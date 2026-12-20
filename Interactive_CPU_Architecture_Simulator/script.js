const exampleProgram = `# Example CPU program
LOAD R1, 10
LOAD R2, 5
ADD R3, R1, R2
SUB R4, R1, R2
AND R5, R1, R2
OR R6, R1, R2
STORE R3, 100
LOADM R7, 100`;

let registers, memory, instructions, pc, completed, lastALU, runningTimer;
const $ = id => document.getElementById(id);
const registerGrid = $('registerGrid');

function resetCPU() {
  if (runningTimer) clearInterval(runningTimer);
  runningTimer = null;
  registers = Array(8).fill(0);
  memory = Array(256).fill(0);
  instructions = parseProgram($('programInput').value);
  pc = 0; completed = 0; lastALU = null;
  $('programStatus').textContent = 'Not started';
  $('systemStatus').textContent = 'Ready';
  $('currentInstruction').textContent = 'Waiting for execution...';
  $('aluValue').textContent = '—';
  $('aluOperation').textContent = '—'; $('aluA').textContent = '—';
  $('aluB').textContent = '—'; $('aluOutput').textContent = '—';
  setCycle('');
  render();
  log('CPU reset. Program loaded with ' + instructions.length + ' instruction(s).');
}

function parseProgram(source) {
  return source.split(/\r?\n/).map((raw, index) => ({raw: raw.trim(), line: index + 1}))
    .filter(item => item.raw && !item.raw.startsWith('#') && !item.raw.startsWith('//'));
}

function parseRegister(token) {
  const match = /^R([0-7])$/i.exec(token.trim());
  if (!match) throw new Error('Invalid register: ' + token + '. Use R0 to R7.');
  return Number(match[1]);
}
function parseNumber(token) {
  const value = Number(token.trim());
  if (!Number.isInteger(value)) throw new Error('Invalid integer value: ' + token);
  return value;
}
function parseInstruction(raw) {
  const split = raw.trim().replace(/,/g, ' ').split(/\s+/);
  return {op: split[0].toUpperCase(), args: split.slice(1)};
}
function setCycle(active) {
  ['Fetch','Decode','Execute','Store'].forEach(name => {
    $('cycle' + name).classList.toggle('active', name.toLowerCase() === active);
  });
}
function log(message, type='info') {
  const box = $('executionLog');
  const empty = box.querySelector('.log-empty');
  if (empty) empty.remove();
  const row = document.createElement('div');
  row.className = 'log-entry';
  row.innerHTML = `<b>${type === 'error' ? 'ERROR' : 'CPU'}</b> · ${escapeHTML(message)}`;
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function render() {
  registerGrid.innerHTML = '';
  registers.forEach((value, i) => {
    const card = document.createElement('div');
    card.className = 'register-card';
    card.innerHTML = `<small>REGISTER R${i}</small><strong>${value}</strong>`;
    registerGrid.appendChild(card);
  });
  $('pcValue').textContent = pc;
  $('completedValue').textContent = completed;
  $('lineCount').textContent = instructions.length + ' instruction(s)';
  showMemory();
}
function showMemory() {
  let address = Number($('memoryAddress').value);
  if (!Number.isInteger(address) || address < 0 || address > 255) address = 100;
  $('memoryAddress').value = address;
  $('memoryAddressLabel').textContent = address;
  $('memoryValue').textContent = memory[address];
}
function updateALU(op, a, b, result) {
  lastALU = result;
  $('aluOperation').textContent = op;
  $('aluA').textContent = a;
  $('aluB').textContent = b === null ? '—' : b;
  $('aluOutput').textContent = result;
  $('aluValue').textContent = result;
}
function stepCPU() {
  if (pc >= instructions.length) {
    $('programStatus').textContent = 'Completed';
    $('systemStatus').textContent = 'Program completed';
    log('Program execution completed.');
    return false;
  }
  const item = instructions[pc];
  const currentPC = pc;
  $('currentInstruction').textContent = item.raw;
  setCycle('fetch'); log(`Fetch: instruction ${currentPC + 1} — ${item.raw}`);
  try {
    setCycle('decode');
    const {op, args} = parseInstruction(item.raw);
    log('Decode: operation ' + op);
    setCycle('execute');
    let result;
    switch (op) {
      case 'LOAD': {
        if (args.length !== 2) throw new Error('Syntax: LOAD R1, 10');
        const rd = parseRegister(args[0]); result = parseNumber(args[1]);
        registers[rd] = result; break;
      }
      case 'MOV': {
        if (args.length !== 2) throw new Error('Syntax: MOV R1, R2');
        const rd = parseRegister(args[0]), rs = parseRegister(args[1]);
        result = registers[rs]; registers[rd] = result; break;
      }
      case 'ADD': case 'SUB': case 'AND': case 'OR': case 'XOR': {
        if (args.length !== 3) throw new Error(`Syntax: ${op} destination, source1, source2`);
        const rd = parseRegister(args[0]), ra = parseRegister(args[1]), rb = parseRegister(args[2]);
        const a = registers[ra], b = registers[rb];
        if (op === 'ADD') result = a + b;
        if (op === 'SUB') result = a - b;
        if (op === 'AND') result = a & b;
        if (op === 'OR') result = a | b;
        if (op === 'XOR') result = a ^ b;
        registers[rd] = result; updateALU(op, a, b, result); break;
      }
      case 'NOT': {
        if (args.length !== 2) throw new Error('Syntax: NOT destination, source');
        const rd = parseRegister(args[0]), rs = parseRegister(args[1]);
        result = ~registers[rs]; registers[rd] = result;
        updateALU(op, registers[rs], null, result); break;
      }
      case 'STORE': {
        if (args.length !== 2) throw new Error('Syntax: STORE R1, 100');
        const rs = parseRegister(args[0]), address = parseNumber(args[1]);
        checkAddress(address); result = registers[rs]; memory[address] = result;
        $('memoryAddress').value = address; break;
      }
      case 'LOADM': {
        if (args.length !== 2) throw new Error('Syntax: LOADM R1, 100');
        const rd = parseRegister(args[0]), address = parseNumber(args[1]);
        checkAddress(address); result = memory[address]; registers[rd] = result;
        $('memoryAddress').value = address; break;
      }
      default: throw new Error('Unknown instruction: ' + op);
    }
    setCycle('store');
    log(`Execute/Store: ${op} completed${result !== undefined ? ' (result: ' + result + ')' : ''}.`);
    pc++; completed++;
    $('programStatus').textContent = pc >= instructions.length ? 'Completed' : 'Running';
    $('systemStatus').textContent = pc >= instructions.length ? 'Program completed' : 'Executing';
    render();
    if (pc >= instructions.length) setCycle('store');
    return true;
  } catch (error) {
    $('programStatus').textContent = 'Error';
    $('systemStatus').textContent = 'Execution error';
    setCycle('');
    log(`Line ${item.line}: ${error.message}`, 'error');
    if (runningTimer) { clearInterval(runningTimer); runningTimer = null; }
    return false;
  }
}
function checkAddress(address) {
  if (!Number.isInteger(address) || address < 0 || address > 255) {
    throw new Error('Memory address must be between 0 and 255.');
  }
}
function runProgram() {
  if (runningTimer) { clearInterval(runningTimer); runningTimer = null; }
  if (pc >= instructions.length) resetCPU();
  $('programStatus').textContent = 'Running';
  runningTimer = setInterval(() => {
    const keepGoing = stepCPU();
    if (!keepGoing || pc >= instructions.length) {
      clearInterval(runningTimer); runningTimer = null;
    }
  }, 650);
}
$('stepBtn').addEventListener('click', () => {
  if (pc === 0 && completed === 0) {
    instructions = parseProgram($('programInput').value);
    $('programStatus').textContent = 'Running';
  }
  stepCPU();
});
$('runBtn').addEventListener('click', runProgram);
$('resetBtn').addEventListener('click', resetCPU);
$('loadExampleBtn').addEventListener('click', () => {
  $('programInput').value = exampleProgram;
  resetCPU();
});
$('clearLogBtn').addEventListener('click', () => {
  $('executionLog').innerHTML = '<div class="log-empty">Execution details will appear here.</div>';
});
$('viewMemoryBtn').addEventListener('click', showMemory);
$('memoryAddress').addEventListener('keydown', event => { if (event.key === 'Enter') showMemory(); });
$('programInput').addEventListener('input', () => {
  const count = parseProgram($('programInput').value).length;
  $('lineCount').textContent = count + ' instruction(s)';
});
resetCPU();
