# Synthetic verification
Baseline on Node 24 produced 76 passing marks with node --test --test-reporter=dot over non-browser tests. node tests/v1-baseline.cjs passed 2/2 for offline manifest membership, script order and scoped transfer timing. These checks do not simulate offline use.
Before release run AGENTS.md Node 22 suite, Chromium and mobile WebKit, screenshot comparisons, large ledger timing, owner and precision parity, synthetic encrypted recovery, mocked sync, offline reload, upgrade and rollback.
