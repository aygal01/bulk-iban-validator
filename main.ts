const fs = require('node:fs');

// Bulk IBAN checksum validator, tuned for least total CPU.
//
// One byte-level pass over the whole input: no string is allocated per
// line, no regex and no BigInt anywhere. Spaces are skipped and a-z is
// upper-cased in place while scanning, so the stripped/upper-cased form
// is never materialised.
//
// Mod-97 is incremental over the rearranged IBAN. The tail (chars from
// position 4 on) is folded into an accumulator as it is scanned: a
// digit appends one decimal digit, a letter appends its two-digit
// value 10..35. The accumulator is reduced mod 97 only when it grows
// past ~2.1e7, so it always stays a small int32 and the expensive
// modulo runs roughly once per six digits instead of once per char.
// The first four chars are packed into their six-digit expansion f
// (two letters, then two digits); at end of line the rearranged value
// is tail * 10^6 + f, and 10^6 mod 97 = 27, so the final check is
// ((acc % 97) * 27 + f) % 97 === 1.
//
// As soon as a line is certainly invalid (a non-alphanumeric or
// non-ASCII byte, a bad leading letter, a non-digit in positions 2-3,
// or a 35th character) the rest of the line is skipped with the native
// Buffer.indexOf memchr instead of the JS loop. The country code is
// already known by then: it is the first two letters, or XX when fewer
// than two leading ASCII letters were seen.
//
// Output lines ("<CC> VALID\n" / "<CC> INVALID\n") are written byte by
// byte into one preallocated buffer that doubles only if the input was
// made of very short lines.

function solve(buf) {
  const n = buf.length;
  let cap = (n >> 1) + 4096;
  let out = Buffer.allocUnsafe(cap);
  let o = 0;
  let i = 0;

  while (i < n) {
    let pos = 0; // non-space chars seen on this line
    let acc = 0; // mod-97 accumulator for chars from position 4 on
    let f = 0; // six-digit expansion of the first four chars
    let c0 = 88; // 'X'
    let c1 = 88; // 'X'
    let ok = 1; // pattern still possible

    while (i < n) {
      let b = buf[i++];
      if (b === 10) break; // LF ends the line
      if (b === 32) continue; // spaces are stripped

      if (pos >= 4) {
        if (b >= 48 && b <= 57) {
          acc = acc * 10 + b - 48;
        } else {
          if (b > 96 && b < 123) b -= 32;
          if (b >= 65 && b <= 90) {
            acc = acc * 100 + b - 55;
          } else {
            ok = 0;
            const nl = buf.indexOf(10, i);
            i = nl < 0 ? n : nl + 1;
            break;
          }
        }
        if (acc > 21474836) acc %= 97;
        pos++;
        if (pos > 34) {
          ok = 0;
          const nl = buf.indexOf(10, i);
          i = nl < 0 ? n : nl + 1;
          break;
        }
      } else if (pos === 0) {
        if (b > 96 && b < 123) b -= 32;
        if (b >= 65 && b <= 90) {
          c0 = b;
          f = b - 55;
          pos = 1;
        } else {
          ok = 0;
          const nl = buf.indexOf(10, i);
          i = nl < 0 ? n : nl + 1;
          break;
        }
      } else if (pos === 1) {
        if (b > 96 && b < 123) b -= 32;
        if (b >= 65 && b <= 90) {
          c1 = b;
          f = f * 100 + b - 55;
          pos = 2;
        } else {
          ok = 0;
          c0 = 88; // fewer than two leading letters: XX
          const nl = buf.indexOf(10, i);
          i = nl < 0 ? n : nl + 1;
          break;
        }
      } else if (b >= 48 && b <= 57) {
        // positions 2 and 3 must be digits
        f = f * 10 + b - 48;
        pos++;
      } else {
        ok = 0;
        const nl = buf.indexOf(10, i);
        i = nl < 0 ? n : nl + 1;
        break;
      }
    }

    if (pos < 2) {
      c0 = 88; // fewer than two leading letters: XX
      c1 = 88;
    }
    if (o + 11 > cap) {
      const grown = Buffer.allocUnsafe(cap * 2);
      out.copy(grown, 0, 0, o);
      out = grown;
      cap *= 2;
    }
    out[o] = c0;
    out[o + 1] = c1;
    out[o + 2] = 32;
    if (ok === 1 && pos >= 15 && ((acc % 97) * 27 + f) % 97 === 1) {
      out[o + 3] = 86; // V
      out[o + 4] = 65; // A
      out[o + 5] = 76; // L
      out[o + 6] = 73; // I
      out[o + 7] = 68; // D
      out[o + 8] = 10;
      o += 9;
    } else {
      out[o + 3] = 73; // I
      out[o + 4] = 78; // N
      out[o + 5] = 86; // V
      out[o + 6] = 65; // A
      out[o + 7] = 76; // L
      out[o + 8] = 73; // I
      out[o + 9] = 68; // D
      out[o + 10] = 10;
      o += 11;
    }
  }

  return out.subarray(0, o);
}

let names = null;
try {
  names = fs.readdirSync('/input');
} catch {
  names = null;
}

let handled = false;
if (names !== null) {
  for (const name of names) {
    if (name.endsWith('.in')) {
      handled = true;
      const answer = solve(fs.readFileSync('/input/' + name));
      fs.writeFileSync('/output/' + name.slice(0, -3) + '.out', answer);
    }
  }
}
if (!handled) {
  process.stdout.write(solve(fs.readFileSync(0)));
}
