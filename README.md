# IBAN Checksum Sprint

Entry for the make.fun bounty "Fastest Bulk IBAN Checksum Validator in Node".

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ansyahh/iban-checksum-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ansyahh/iban-checksum-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bounty: https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

`main.ts` reads the one input file in `/input` (or `MAKEFUN_INPUT_DIR`)
and writes one answer line per input line to `/output` (or
`MAKEFUN_OUTPUT_DIR`): `CC VALID`, `CC INVALID`, or `XX INVALID` when
the first two non-space characters are not both ASCII letters. A line
is valid when, with spaces removed and letters upper-cased, it is
15–34 characters, matches `[A-Z]{2}[0-9]{2}[A-Z0-9]+`, and the IBAN
mod-97 checksum (first four characters moved to the end, letters
counted as 10–35) leaves remainder 1.

It makes a single pass over the input bytes: spaces are skipped and
case is folded on the fly, digits are gathered into 13-digit chunks
before reducing mod 97, and a line already known to be invalid is
skipped to its newline with a native buffer search. No dependencies.
