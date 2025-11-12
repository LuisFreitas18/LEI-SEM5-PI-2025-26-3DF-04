/**
 * Prolog Executor (Node.js)
 * Executes SWI-Prolog queries and returns JSON
 * Called by C# backend via Process.Start()
 * 
 * Usage:
 *   node prolog-executor.js <query> <prolog-file>
 * 
 * Example:
 *   node prolog-executor.js "obtain_seq_shortest_delay([navio(1,30,100,15),navio(2,60,80,10)], Seq, Delay)" "../prolog/main.pl"
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Parse arguments
const args = process.argv.slice(2);
if (args.length < 2) {
  console.error(JSON.stringify({
    success: false,
    error: 'Missing arguments',
    usage: 'node prolog-executor.js <query> <prolog-file>'
  }));
  process.exit(1);
}

const prologQuery = args[0];
const prologFile = args[1];
const prologPath = args[2] || 'swipl'; // Default to system swipl

// Validate Prolog file exists
const absolutePrologFile = path.resolve(__dirname, prologFile);
if (!fs.existsSync(absolutePrologFile)) {
  console.error(JSON.stringify({
    success: false,
    error: `Prolog file not found: ${absolutePrologFile}`
  }));
  process.exit(1);
}

// Execute Prolog query
const startTime = Date.now();

const prologArgs = [
  '-g', prologQuery,
  '-g', 'halt',
  '-t', 'halt(1)',
  absolutePrologFile
];

const prolog = spawn(prologPath, prologArgs);

let stdout = '';
let stderr = '';

prolog.stdout.on('data', (data) => {
  stdout += data.toString();
});

prolog.stderr.on('data', (data) => {
  stderr += data.toString();
});

prolog.on('close', (code) => {
  const executionTime = Date.now() - startTime;

  if (code !== 0) {
    console.error(JSON.stringify({
      success: false,
      error: 'Prolog execution failed',
      stderr: stderr,
      exitCode: code,
      executionTime: executionTime
    }));
    process.exit(1);
  }

  // Parse Prolog output
  try {
    const result = parseOutput(stdout);
    console.log(JSON.stringify({
      success: true,
      sequence: result.sequence,
      delay: result.delay,
      executionTime: executionTime,
      rawOutput: stdout.trim()
    }));
    process.exit(0);
  } catch (parseError) {
    console.error(JSON.stringify({
      success: false,
      error: 'Failed to parse Prolog output',
      message: parseError.message,
      rawOutput: stdout,
      executionTime: executionTime
    }));
    process.exit(1);
  }
});

// Timeout (30 seconds)
setTimeout(() => {
  prolog.kill();
  console.error(JSON.stringify({
    success: false,
    error: 'Prolog execution timeout (30s)'
  }));
  process.exit(1);
}, 30000);

/**
 * Parse Prolog output
 * Expected format: sequence([1,2,3]). delay(45).
 * or: sequence([va,vb,vc]). delay(45).
 */
function parseOutput(output) {
  const lines = output.trim().split('\n');
  
  let sequence = null;
  let delay = null;

  for (const line of lines) {
    // Match: sequence([1,2,3]) or sequence([va,vb,vc])
    const seqMatch = line.match(/sequence\(\[([\w,\s]+)\]\)/);
    if (seqMatch) {
      // Split by comma and parse - handle both numbers and atoms
      sequence = seqMatch[1].split(',').map(item => {
        item = item.trim();
        // Check if it's a number
        if (/^\d+$/.test(item)) {
          return parseInt(item);
        }
        // Otherwise return as string (atom)
        return item;
      });
    }

    // Match: delay(45)
    const delayMatch = line.match(/delay\((\d+)\)/);
    if (delayMatch) {
      delay = parseInt(delayMatch[1]);
    }
  }

  if (sequence === null || delay === null) {
    throw new Error('Could not parse sequence or delay from Prolog output');
  }

  return { sequence, delay };
}
