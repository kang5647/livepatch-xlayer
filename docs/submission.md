# Submission draft for user review

Status: ready for content review, not submitted. This is a deterministic TapeOut developer-tool submission hypothesis, not a qualified AI-pipeline winner: the mandatory AI advantage gate failed, and that policy is unchanged. Official authenticated form fields and required team details have not been inspected. This copy describes the implemented scope; it is not a completed form.

**Project:** Livepatch

**One sentence:** Describe a change to the onchain app you own, try it, and apply the exact reviewed files together—only if its current source still matches.

## Problem and users

DeWEB publishers already maintain applications whose files live in TapeOut containers. Replacing those files in separate transactions can expose incompatible versions while wallet confirmations are pending. A publisher serving BSC, X Layer and Base describes this happening in production and using a server snapshot to work around it; native `.tape` readers remain affected. This is evidence from one publisher, not a measured market size or a customer relationship.

The first users are owners and maintainers of small existing TapeOut apps. The first supported job is a small behavior update involving coupled HTML, JavaScript and configuration files. A read-only inventory and hash verification found one concrete compatible six-file published app (Forgeout, 253,955 bytes), with two small files inside the edit budget. This establishes compatibility, not a requested maintenance job or customer. Large monolithic files remain outside the edit scope.

## What the product does

Livepatch reads the actual full site at a pinned block and verifies its bytes. A compatible external assistant can propose semantic file edits through real WebMCP tools. The owner tries an isolated candidate and reviews the exact source changes. A dedicated helper then checks the entire bounded file list, fallback, metadata, actual bytes and current NFT owner in the update transaction. If the draft is stale or a write fails, its patch writes revert together.

The user can refresh and rebase, export the review artifact, conditionally undo a confirmed patch, and revoke the helper. The assistant cannot approve or publish through its tools.

## Why X Layer and TapeOut are integral

The output is a mutation of an **existing X Layer TapeOut site's authoritative state**, not an NFT or receipt attached to an otherwise independent editor. TapeOut provides the live file store, native container binding and NFT-holder authorization; X Layer executes the conditional state transition. Removing them prevents that promised update.

Current SiteRegistry: `0xd6efb7adcc9c83dc4924ad56f6a8e4e969b9adb6`, chain196. Current client-reviewed implementation: `0xa85c4143d1d4a77f54b8e4ecc9e6d1418afea45f`. These are existing protocol dependencies, not our deployments. Our helper currently has only local-fork deployments; no mainnet address is claimed.

## Difference from current tools

TapeCode already offers AI editing and imports. TapeNow already offers preview, publication, readback, restore and export; its published documentation explicitly describes non-atomic onchain replacement. Smart-wallet batches already make multiple calls atomic. The scoped contribution is the complete small-site **stale-state precondition plus bounded atomic replacement**, connected to a source-first editing flow. We do not claim batching, AI coding or release manifests are new inventions.

## Evidence and limits

Actual X Layer reads recovered published files and matched their stored hashes. Local-fork tests exercised real registry authorization, atomic application, rejection of changed dependencies, revocation/expiry and ownership transfer. A traced failing second write rolled back the earlier internal write. Browser testing completed assistant proposal, visible behavior change, conflict rejection, refresh/reapproval, application/readback and conditional undo.

The independent synthetic AI comparison found the generic baseline correct on a case our candidate initially rejected. It does not prove AI superiority or reduced operator time. Native deterministic enforcement—not model judgment—decides whether a patch can apply.

V1 supports complete1–8file text apps,256KiB original and projected content, with both changed original bytes and replacement bytes bounded to8KiB. It does not provide large-bundle deployment, arbitrary migrations or guaranteed continuity for already-open pages. The helper trusts upgradeable protocol contracts; client implementation checks do not make those dependencies immutable. This is not an external security audit.

## Adoption and business hypothesis

Reach existing DeWEB maintainers through public TapeOut developer communities, publishing-tool users and the documented release-consistency discussion. The product can work without a partner integration. Start with a free portable editor/helper; test paid team workflows, managed checks and support only if repeated update use justifies them. No customers, willingness to pay, revenue, outreach or retention have been established.

## Submission assets and remaining fields

- Working judge-accessible URL: https://livepatch-xlayer-2026.lunarmouse9.chatgpt.site (public audience, browser trial verified).
- Public source URL: https://github.com/kang5647/livepatch-xlayer.
- Demo video: https://github.com/kang5647/livepatch-xlayer/releases/tag/review-2026-12-06 — 2:04 edited screen-capture walkthrough of actual local-fork tests; clearly labeled synthetic fixture and no mainnet writes. Video binaries are release assets outside Git history.
- Mainnet helper/fixture deployment: not performed; local-fork evidence must remain labeled.
- Team/contact/eligibility and any recipient wallet: required facts still to be supplied if the official form asks.
- Final form review and binding terms: awaiting user review; no submission authorization implied by this draft.

The official page, rechecked6December2026, lists a provisional deadline of7December2026 at23:59UTC, equivalent to8December2026 at07:59Singapore. Recheck before the final submission.
