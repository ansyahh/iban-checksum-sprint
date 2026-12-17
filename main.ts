import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Bulk IBAN checksum validator.
//
// One pass over the input bytes. Spaces are skipped and lower-case
// letters are folded up as they arrive, so no cleaned-up copy of any
// line is ever built. The first four compact characters are held
// aside (the IBAN rule moves them to the end); everything after them
// feeds a running remainder. Digits are gathered into a chunk of up
// to 13 decimal digits before reducing mod 97, which keeps every
// intermediate product below 2^53 and cuts the number of divisions
// to about two per line. A line that is already known to be invalid
// (bad leading letters, a letter among the check digits, junk inside,
// or a 35th compact character) is skipped to its newline with the
// native Buffer search instead of being walked byte by byte.

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const fileName = readdirSync(inputDir)[0];
const buf = readFileSync(join(inputDir, fileName));
const n = buf.length;

// Prebuilt answer lines: index (first*26 + second)*2 + valid.
const answers = new Array(26 * 26 * 2);
for (let a = 0; a < 26; a++) {
  for (let b = 0; b < 26; b++) {
    const cc = String.fromCharCode(65 + a, 65 + b);
    answers[(a * 26 + b) * 2] = cc + " INVALID\n";
    answers[(a * 26 + b) * 2 + 1] = cc + " VALID\n";
  }
}
const XX_INVALID = "XX INVALID\n";
const POW10 = [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000,
  100000000, 1000000000, 10000000000, 100000000000, 1000000000000,
  10000000000000];

// Answers are concatenated onto one string: measured faster on the
// 95k-line practice case than pushing onto an array and joining.
let out = "";
let i = 0;
while (i < n) {
  let pos = 0;          // compact characters seen on this line
  let ccIndex = -1;     // first*26 + second once both letters are in
  let headA = 0;        // value (10-35) of the first letter
  let headB = 0;        // value (10-35) of the second letter
  let checkDigits = 0;  // the two check digits as a number 0-99
  let acc = 0;          // remainder of the part after character four
  let chunk = 0;        // pending decimal digits, not yet reduced
  let chunkDigits = 0;
  let answer = null;    // set early when the line is known invalid

  while (i < n) {
    const byte = buf[i++];
    if (byte === 10) break;       // newline ends the line
    if (byte === 32) continue;    // spaces are removed

    if (pos < 2) {
      // The two leading characters must both be ASCII letters.
      let letter;
      if (byte >= 65 && byte <= 90) letter = byte - 65;
      else if (byte >= 97 && byte <= 122) letter = byte - 97;
      else { answer = XX_INVALID; break; }
      if (pos === 0) headA = letter + 10;
      else { headB = letter + 10; ccIndex = (headA - 10) * 26 + letter; }
    } else if (pos < 4) {
      // Check digits: digits only.
      if (byte < 48 || byte > 57) { answer = answers[ccIndex * 2]; break; }
      checkDigits = checkDigits * 10 + (byte - 48);
    } else if (pos >= 34) {
      // A 35th compact character makes the line too long.
      answer = answers[ccIndex * 2];
      break;
    } else if (byte >= 48 && byte <= 57) {
      if (chunkDigits === 13) {
        acc = (acc * POW10[13] + chunk) % 97;
        chunk = 0;
        chunkDigits = 0;
      }
      chunk = chunk * 10 + (byte - 48);
      chunkDigits++;
    } else {
      let value;
      if (byte >= 65 && byte <= 90) value = byte - 55;
      else if (byte >= 97 && byte <= 122) value = byte - 87;
      else { answer = answers[ccIndex * 2]; break; }
      if (chunkDigits > 11) {
        acc = (acc * POW10[chunkDigits] + chunk) % 97;
        chunk = 0;
        chunkDigits = 0;
      }
      chunk = chunk * 100 + value;
      chunkDigits += 2;
    }
    pos++;
  }

  if (answer !== null) {
    // Skip the rest of the rejected line in one native search.
    const nl = buf.indexOf(10, i);
    i = nl === -1 ? n : nl + 1;
    out += answer;
    continue;
  }
  if (pos < 15) {
    out += ccIndex === -1 ? XX_INVALID : answers[ccIndex * 2];
    continue;
  }
  acc = (acc * POW10[chunkDigits] + chunk) % 97;
  const tail = (headA * 100 + headB) * 100 + checkDigits;
  const valid = (acc * 1000000 + tail) % 97 === 1;
  out += answers[ccIndex * 2 + (valid ? 1 : 0)];
}

writeFileSync(join(outputDir, fileName.replace(/\.in$/, ".out")), out);
