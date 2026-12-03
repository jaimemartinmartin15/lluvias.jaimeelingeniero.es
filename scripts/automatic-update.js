#!/usr/bin/env node

const fs = require('fs');

function mergeLinesIfPossible(fileLines, l1, l2) {
  if (!fileLines[l1].trim().endsWith(';0') || !fileLines[l2].trim().endsWith(';0')) return;

  const pattern = /^\d{2}\/\d{2}\/\d{4}-\d{2}\/\d{2}\/\d{4};0$/;
  if (pattern.test(fileLines[l2].trim())) {
    const firstDate = fileLines[l1].trim().replace(';0', '');
    fileLines[l2] = fileLines[l2].replace(/-\d{2}\/\d{2}\/\d{4};0$/, `-${firstDate};0`);
    fileLines.splice(l1, 1);
    console.log(`Updated range: \x1b[36m${fileLines[l1]}\x1b[0m`);
    return;
  }

  // create a range with both lines and remove line 1
  const firstDate = fileLines[l1].trim().replace(';0', '');
  const secondDate = fileLines[l2].trim().replace(';0', '');
  fileLines[l2] = `${secondDate}-${firstDate};0`;
  fileLines.splice(l1, 1);
  console.log(`Merged lines into range: \x1b[36m${fileLines[l1]}\x1b[0m`);
}

const FILES_TO_UPDATE = ['src/data/pluviometro-1.txt', 'src/data/pluviometro-2.txt'];
for (let fileName of FILES_TO_UPDATE) {
  const today = new Date();
  const todayFormatted = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;

  console.log(`\nProcessing data file \x1b[32m${fileName}\x1b[0m for date \x1b[36m${todayFormatted}\x1b[0m`);

  const fileLines = fs.readFileSync(fileName, 'utf-8').split('\n');
  // check if today is already added in the file
  if (fileLines.some(line => line.includes(todayFormatted))) {
    console.log(`Data already exists. Skipping file.`);
    continue;
  }

  const newLine = `${todayFormatted};0`;

  // first day of the month
  if (today.getDate() === 1) {
    console.log(`First day of the month`);

    // insert header line for the current month and year
    const monthName = today.toLocaleString('es-ES', { month: 'long' });
    const headerLine = `# ${monthName.toUpperCase()} ${today.getFullYear()}`;
    fileLines.splice(2, 0, headerLine);
    console.log(`Comment month year added: \x1b[36m${headerLine}\x1b[0m`);

    // insert a new line for the current day with 0 rainfall
    fileLines.splice(3, 0, `${newLine}\n`);
    console.log(`Default rain data line added: \x1b[36m${newLine}\x1b[0m`);

    mergeLinesIfPossible(fileLines, 5, 6);
  } else {
    fileLines.splice(3, 0, `${newLine}`);
    console.log(`Default rain data line added: \x1b[36m${newLine}\x1b[0m`);

    mergeLinesIfPossible(fileLines, 4, 5);
  }


  // write to file
  fs.writeFileSync(fileName, fileLines.join('\n'), 'utf-8');
}

console.log('');