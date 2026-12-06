# Livepatch product brief

Status: working research prototype; 6 December 2026. This is not a qualified market winner, audited deployment, or claim of customer adoption.

## User and wanted outcome

An owner maintains an existing small TapeOut application on X Layer. They want to change its behavior, try the change, and update the actual owned application without publishing only half the change or overwriting a revision made after they reviewed it.

The complete job is **read the current app → request a behavior change → inspect and try the candidate → authorize an exact conditional replacement → verify the resulting native files → continue editing or leave with an export**. It is not a website generator with an optional onchain receipt.

## What is actually evidenced

TapeNow publisher tizerluo [reported production mixed-version publication windows on 1 October 2026](https://github.com/TapeOutProtocol/TAPs/issues/30#issuecomment-5935892996): separate holder-signed transactions can leave new HTML with old JavaScript for minutes. The publisher described an HTTPS snapshot workaround that does not protect direct native readers. Its [10 October follow-up](https://github.com/TapeOutProtocol/TAPs/issues/30#issuecomment-6098974382) said improved deletion ordering still left in-place replacements non-atomic. These are direct maintainer reports, not inferred complaints from a feature list.

[Issue 30](https://github.com/TapeOutProtocol/TAPs/issues/30) proposes release manifests. It is an issue/proposal, not evidence that a universal release-manifest standard is currently deployed. The separate [TapeKit issue 13](https://github.com/TapeOutProtocol/TapeKit/issues/13) describes a maintainer's duplicated-library update burden across two native apps. It does not establish a lost-source incident or demand for an AI editor.

**A real bounded inventory is now verified, but customer demand remains unverified.** All three sampled real sites exceeded the initial 32 KiB cap. After a separate native experiment, the supported whole-site bound was increased to 256 KiB while retaining eight files and symmetric 8 KiB changed-file budgets. A read-only check on 6 December 2026 verified all six [Forgeout](https://github.com/davieslennox0/tapeout-forge) files, their bytes and SHA-256 hashes: 253,955 bytes in container `0x43Eb520b45AAEDc24ED4cA3Ab29a6b384CF56956`, owner `0x1F4d4B97d9cFD57b2F5CED5b87249ECCa95920E5`, at block `0x4a3176c`.

Only `benchmarks.html` (7,246 bytes) and the modulepreload polyfill (711 bytes) fit the changed-old-file budget individually or together (7,957 bytes combined); replacement totals must also fit 8,192 bytes. Its main entry and application bundles cannot be edited under this limit. This establishes a real eligible snapshot and mathematically possible small replacements—not an identified useful edit, owner consent, a customer, or tested preview compatibility. No third-party app was executed or modified.

The other inspected sites remain unsuitable for editing: Fusebox has one 164,087-byte file, exceeding the changed-file budget; TapeID has 31 files, exceeding the inventory cap. The 121-path game remains excluded. The public TapeWeb directory's dynamic entries and TapeNow's own QA gateway could not be retrieved in the bounded check.

## Bounded mechanism

The client reads the complete eligible site's files and metadata at a pinned block. A compatible browser assistant can propose semantic replacements; manual replacement import remains possible. The owner sees the exact candidate, runs a restricted preview, and approves that version. A dedicated helper checks the recorded complete site state and applies bounded replacements in one transaction. A conflicting state or failed write rejects the transaction.

This separates two benefits that must not be conflated:

- **Assisted editing:** the model may help change coupled behavior across HTML, JavaScript and configuration. It can be wrong. A generic coding assistant is a serious baseline.
- **Native conditional publication:** transaction-enforced preconditions and atomic writes prevent the tested stale or partial update cases. This is deterministic contract behavior, not model intelligence.

Removing the native contracts prevents the core outcome of updating those existing owner-controlled files. Hosting a preview or a receipt elsewhere is not equivalent. Conversely, this does not establish that every website belongs on TapeOut or that Livepatch is the best publisher.

## V1 boundary and full journey

V1 accepts complete sites of 1–8 existing text files, at most 256 KiB of complete old and resulting text. The total old bytes of changed files and total replacement bytes must each be at most 8 KiB, so conditional undo remains within the same bound. It replaces existing paths only. It does not add or delete paths, migrate backends, recover private keys, change external contract state, or promise arbitrary frameworks work in preview.

1. Open a native target and read the bounded complete source. Unsupported size, malformed data, ownership uncertainty or implementation mismatch stops preparation.
2. State a behavior change to a compatible WebMCP assistant, or import replacements. There is no embedded fake model or required hosted-model secret.
3. Compare current and candidate files and behavior. Editing the candidate invalidates approval.
4. Review the exact helper, owner authority, short-lived permission and replacement transaction before deliberately signing. The local rehearsal uses fork-only test identities and funds.
5. Apply and verify the receipt and exact resulting bytes. Readback establishes publication, not semantic correctness.
6. If another writer changed the app, preserve the draft, refresh the full source, reconcile the change and obtain new approval. Do not silently overwrite.
7. Undo is a new conditional patch against the current state, not a historical overwrite privilege. Export source and patch context; revoke the helper to leave.

A subsequent edit repeats the workflow with fresh state. The repeat-use hypothesis is fewer manual publication handoffs and fewer failed repairs for owners who regularly maintain small native apps. No observed retention is claimed.

## Current alternatives and falsifiers

TapeNow already imports builds, supports publisher workflows and documents non-atomic updates. TapeCode already supports AI editing, local projects and imports/exports; absence of a verified chain-import capability in this review is not proof that it lacks one. A generic assistant plus source export and the current publisher is the strong workflow baseline. A competent baseline may also author a proper conditional-update script.

Immutable versioned files and a release manifest can offer a different release mechanism when clients resolve the manifest correctly. A universal manifest-aware viewer might remove much of this project's advantage. Livepatch's bounded atomic write does not guarantee that browser reads across different blocks or caches are mutually consistent.

**The AI-utility gate failed the present comparison: the strong generic coding baseline was equal or better.** No qualified AI winner or measured reduction in human effort is claimed. An optional assistant interface may remain useful, but does not rescue that failed gate. The developer-tools submission hypothesis is deterministic native maintenance; the event allowing developer tools without mandatory AI does not alter the pipeline’s frozen AI requirement or turn this into a pipeline-approved selection. Own-authored MIT fixtures are test inputs, not customer projects. Fork tests demonstrate native mechanics against the tested deployed-registry state; they are not a mainnet deployment or external security audit.

## Business and reach hypotheses

Potential user: a holder who maintains a small native utility or publisher acceptance app. Potential buyer: a repeat publisher supporting such holders. A paid editor or maintenance subscription is a hypothesis only; no willingness-to-pay, reachable eligible customer count, customer interview or recurring revenue has been established. Existing publisher discussions are a route for future consent-based discovery, not permission to contact participants or evidence of interest in this product.

Before a commercial recommendation, identify at least one actual eligible owner and their next legitimate edit, compare the whole job against their current tools, and measure setup cost separately from repeat edits. Stop or narrow the product if the eligible population is negligible, the existing publisher already delivers the same accepted outcome, a generic assistant performs the full job as easily, or helper permissions and trust cost outweigh the saved effort.

## Acceptance and remaining release decisions

Engineering acceptance includes complete read-set conflict rejection, all-or-nothing writes even after an internal write fails, authority/expiry/revocation checks, exact readback, draft recovery and conditional undo. Root maintains current test counts and observed browser results in the README and trust document; those results must not be extrapolated to arbitrary sites or future contract upgrades.

Before a real deployment or user transaction: confirm current supported contract identities, inspect helper and client trust boundaries, verify a real eligible target with its owner, and make permission/revocation and unsupported-preview behavior understandable. The helper relies on upgradeable native contracts; client checks cannot erase an upgrade race. Other authorized writers can bypass this helper. No software check proves an AI-generated edit is safe or useful.

The increased source bound was tested independently using self-authored six-file inputs totaling 253,955 bytes against the pinned native fork: apply approximately 4 million gas, undo approximately 3.9 million, and stale changes in a 90 KiB dependency rejected, under the observed 210 million block gas limit. These observations justify a bounded prototype capacity change, not arbitrary-size support or a promise about future block limits. The actual Forgeout read is separate evidence and was not used as executed third-party code.
