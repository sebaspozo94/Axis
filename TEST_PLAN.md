# Synthetic verification
Baseline on Node 24 produced 76 passing marks with node --test --test-reporter=dot over non-browser tests. node tests/v1-baseline.cjs passed 2/2 for offline manifest membership, script order and scoped transfer timing. These checks do not simulate offline use.
Before release run AGENTS.md Node 22 suite, Chromium and mobile WebKit, screenshot comparisons, large ledger timing, owner and precision parity, synthetic encrypted recovery, mocked sync, offline reload, upgrade and rollback.

80/80 non-browser checks passed on Node 24. For independent V89 parity, export git show 5d3fede:finance.js to a temporary .cjs file outside the repo and set AXIS_V89_FIXTURE to its absolute path for node tests/finance-parity.cjs. Passed with 2,000 generated records. Without this option the test compares source and bundle only. Pinned WebKit requires missing host libraries.
