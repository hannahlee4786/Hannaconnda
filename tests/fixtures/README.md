# Published save fixture

`published-first-promotion-v3.json` was generated in this implementation from the unmodified career reducer, world, Junior content and contracts at commit `d300932493187b8ad70327f4ff875e990a61f9d2`. A temporary source-module harness drove ordinary → Inbox → ordinary → review with grade-2 replies, then removed its temporary files. It did not run another app or use a live browser save.

The fixture uses the original envelope version 3, `first-promotion-1` catalog, completed review session and career counters. The timestamp is fixed for reproducibility. Both browser projects restore it through the real migration before choosing Begin Engineer chapter. Unit tests derive the older v1/v2 world shapes and cover pending sessions, settings-only envelopes, and the old delivered-after-retry scheduler case.
