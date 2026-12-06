# Evidence snapshots

Raw test reports are preserved unchanged. `tests/contract-256k-results.json` records SHA256 of the original native session file. Its matching bytes are archived at `tests/artifacts/fork-session-native256k-proof.json` and in source commit `221358142c10a615d4eac29ceb37e459b6d7c29f`.

The mutable local session path was refreshed by a later root-owned execution of the same 19 native checks. That later metadata is `tests/artifacts/fork-session.json`, also copied to the public `dist/evidence/final-native-session.json`. Different local block hashes do not imply mainnet writes. The complete browser receipt log retains failed infrastructure attempts alongside successful fork writes.

All source and artifact hashes for the deployed contract remain inspectable. Browser tests added a live read-only mainnet source check without running third-party code. The 124-second walkthrough is edited screen captures, not a continuous real-time recording. Media are hosted as GitHub release assets and remain outside Git history.
