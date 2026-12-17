# bulk-iban-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/aygal01/bulk-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/aygal01/bulk-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Validates bulk IBAN checksums at least total CPU: `main.ts` (Node 22,
standard library only) reads one candidate IBAN per line from
`/input/<id>.in` and writes `<CC> VALID` or `<CC> INVALID` per line to
`/output/<id>.out` (`XX INVALID` when fewer than two leading ASCII
letters). Spaces are stripped and letters upper-cased; an IBAN is
valid iff its length is 15..34, it matches `^[A-Z]{2}\d{2}[A-Z0-9]+$`,
and the rearranged mod-97 checksum is 1. The scan is a single
byte-level pass with no per-line string allocation, no regex and no
BigInt: mod-97 is folded incrementally with the reduction batched
over several digits, certainly-invalid lines are skipped with the
native `Buffer.indexOf`, and output is written byte by byte into one
preallocated buffer. With no `/input` files it reads stdin and writes
stdout, so the public sample runs as `node main.ts < sample.txt`.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=kids-edukasi&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
