#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');

// Clean up old binary to force fresh download on next launch
const binaryPath = path.join(
  os.homedir(),
  '.config',
  'manicode',
  process.platform === 'win32' ? 'alancode.exe' : 'alancode'
);

try {
  fs.unlinkSync(binaryPath);
} catch (e) {
  /* ignore if file doesn't exist */
}

console.log('\n');
console.log('⚡ Welcome to AlanCode!');
console.log('\n');
console.log('To get started:');
console.log('  1. cd to your project directory');
console.log('  2. Run: alancode');
console.log('\n');
console.log('Example:');
console.log('  $ cd ~/my-project');
console.log('  $ alancode');
console.log('\n');
console.log('For more information, visit: https://github.com/Alan-911/code-buff-with-Alan');
console.log('\n');
