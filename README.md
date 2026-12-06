# Livepatch

**Change the app you own. Apply exactly the files you reviewed—or change none of them.**

Livepatch is a bounded editor for **existing TapeOut applications on X Layer**. It reads the current onchain files, exposes them to a compatible browser assistant for semantic edits, previews the candidate in an isolated frame, and prepares an owner-authorized conditional update. The helper contract compares the complete small site's recorded state before writing any replacement. An intervening edit, changed owner, missing permission or failed write rejects the patch.

This is a working prototype, not an audited service or a claim of validated demand. No mainnet deployment or submission has been performed. The currently verified write path is a local fork of the real X Layer contracts.

## The actual problem

A publisher operating on BSC, X Layer and Base [reported production mixed-version windows](https://github.com/TapeOutProtocol/TAPs/issues/30#issuecomment-5935892996) while signing separate file transactions. Its server-pinned HTTPS snapshots avoid this for its gateway, but native `.tape` readers do not receive that protection. A [follow-up](https://github.com/TapeOutProtocol/TAPs/issues/30#issuecomment-6098974382) explains why better deletion ordering still does not make replacement atomic.

Livepatch targets small existing apps, rather than introducing a token or storing a receipt for an offchain task. Removing X Layer or TapeOut prevents the core outcome: changing those actual owner-controlled onchain files under a transaction-enforced precondition.

Review the [public application](https://livepatch-xlayer-2026.lunarmouse9.chatgpt.site), [test evidence](https://livepatch-xlayer-2026.lunarmouse9.chatgpt.site/evidence.html), [submission draft](docs/submission.md), and [2:04 walkthrough](https://github.com/kang5647/livepatch-xlayer/releases/tag/review-2026-12-06). The walkthrough uses edited actual screen captures, not an uninterrupted live recording.

## Run

Node22+ is required.

```sh
npm ci
npm test
npm run dev
```

Open `http://127.0.0.1:4175`. The local example is explicitly offchain and cannot be published as a mainnet target. Ordinary browsers support manual JSON patch import. A browser supporting this page's WebMCP interface can let its existing assistant read source and propose replacements. There is no embedded model, API key or pretend chat response.

For a read-only mainnet source check, enter `6.2.272` (Forgeout). This is a third-party site, not our customer or property. Source hashes can be checked without executing its code. Only its current owner could publish; most of its files exceed the edit budget.

For an actual isolated native rehearsal:

```sh
LIVEPATCH_KEEP=1 node tools/fork-demo.mjs
```

Leave that process running, start the preview in another terminal, and choose **Open local X Layer fork**. The script creates a fresh fixture NFT and container on the **local fork only**, installs original MIT test files and a helper, and tests native permissions. Its upstream proxy forwards read RPC methods only. Wallet keys and funding from Anvil are test-only; no mainnet transaction is sent. Public static hosting does not include this local write bridge.

## Complete flow

1. Read an existing site and verify its full bounded file set at a pinned block.
2. Ask the connected assistant for a behavior change, or import replacements.
3. Try current and proposed behavior; inspect exact before/after files.
4. Approve this source and patch. A changed candidate or refreshed source invalidates approval.
5. For a real target, connect the current NFT owner's wallet; prepare/verify a dedicated helper, review a short-lived operator grant, and apply deliberately.
6. Confirm the receipt and read back the exact changed bytes. Recheck behavior separately.
7. On conflict, retain the draft, refresh, compare and approve a new patch. Undo is another conditional patch. Export source and patch context or revoke the helper to leave.

## Limits that matter

- Existing-file replacements only: complete sites of1–8files, at most256KiB original and projected text, and at most8KiB of both changed original bytes and replacement bytes. New paths, deletion, backend migrations, binary assets and arbitrary contract calls are outside V1.
- Full manifest and fallback are checked, rather than trusting an AI-inferred dependency list.
- The helper has no owner/admin switch and binds one native container. It **trusts the upgradeable SiteRegistry and native identity contracts**. It cannot independently pin another contract's EIP1967 storage slot. Client implementation checks do not eliminate an upgrade race.
- Atomic writes give one coherent onchain file state at a pinned block. They do not migrate already-open browser sessions, guarantee app correctness, or update prices and permissions held in a separate application contract.
- Preview frames have no parent or wallet access. Resource loading is restricted; variable imports, cyclic modules, servers and other unsupported behavior can fail preview. Source remains exportable. Preview is not an audit.
- A connected assistant can make a wrong edit. The independent synthetic comparison favored the generic baseline on one case and does not establish model superiority or lower human effort.

## Evidence and delivery

- Sixteen core/lifecycle tests and four fork-readiness checks cover bounds, integrity, full read sets and helper bytecode verification.
- Nineteen integration checks exercised the actual deployed-registry path on a local X Layer fork, including grants, revocation, expiry, manifest/fallback drift, ownership transfer and binding checks.
- An earlier10-check experiment additionally demonstrated a traced mid-batch failure rolling back the first successful internal write, and ordinary separate writes exposing mixed state.
- Actual browser testing exercised WebMCP proposals, semantic previews, stale rejection, refresh/reapproval, successful fork application/readback, and conditional undo.

These are bounded engineering observations, not an external audit or customer adoption. See [the submission draft](docs/submission.md) and [trust and scope](docs/trust-and-scope.md). All demo video and screenshot files stay outside this checkout; repositories contain links and lightweight provenance only.
