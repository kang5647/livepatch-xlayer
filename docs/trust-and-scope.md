# Trust and scope

The source reader checks one X Layer RPC observation, a pinned block and its hash, registry implementation, container identity, complete file list and byte hashes. One operator can lie or become unavailable. No independent-node quorum is claimed.

The client accepts a specific registry implementation. The helper cannot read another proxy's implementation storage slot. Both client and helper depend on the protocol's upgrade governance; runtime pinning of our helper is not a guarantee against a later registry upgrade.

The helper is bound to one registered processor/token/container and can be called only by the current NFT owner. A SiteRegistry operator grant is separate authority. The application prepares a600second grant; the owner may revoke it with TTL0. The helper does not accept arbitrary target calls or move funds. Code correctness remains subject to review; tests are not an audit.

The whole site, not a guessed dependency subset, must fit V1. Manifest order, count, fallback, metadata and actual file hashes are transaction preconditions. Other operators can still change the site in other transactions; a subsequent update is not prevented by a prior successful receipt. Readback and current source must be distinguished from historical confirmation.

Reading mainnet source does not execute it. Preview execution requires an explicit action and is reset on refresh or restored work. Previews run in opaque sandbox frames without parent, wallet or persistent production storage access. Their forms are allowed so handlers can run, while default submissions and resource connections are restricted. General browsers do not provide an absolute outbound-navigation containment guarantee through these attributes. Only bounded text apps are supported; unsupported imports, external services and other behavior must be reported rather than simulated.

The fork rehearsal is development-only. Its server binds127.0.0.1, restricts JSON writes to the same origin, accepts only the fixed local fixture, and verifies a localhost Anvil RPC. The upstream transport permits reads only. Public static hosting has no impersonation or fork write service.

No mainnet wallet, seed phrase, private key, signature or fund transfer has been used during development. Any real deployment/grant/apply/undo/revocation requires the actual owner's explicit wallet action, with its own gas cost.
