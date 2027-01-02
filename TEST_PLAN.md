# Synthetic verification
Baseline on Node 24 produced 76 passing marks with node --test --test-reporter=dot over non-browser tests. node tests/v1-baseline.cjs passed 2/2 for offline manifest membership, script order and scoped transfer timing. These checks do not simulate offline use.
Before release run AGENTS.md Node 22 suite, Chromium and mobile WebKit, screenshot comparisons, large ledger timing, owner and precision parity, synthetic encrypted recovery, mocked sync, offline reload, upgrade and rollback.

80/80 non-browser checks passed on Node 24. For independent V89 parity, export git show 5d3fede:finance.js to a temporary .cjs file outside the repo and set AXIS_V89_FIXTURE to its absolute path for node tests/finance-parity.cjs. Passed with 2,000 generated records. Without this option the test compares source and bundle only. Pinned WebKit requires missing host libraries.

Storage checkpoint passed 82/82 non-browser checks on Node 24 and both browser smoke paths through local index.html. Used temporary single-engine copies of tests/browser-smoke.cjs, Playwright 1.51.1 desktop Chromium and 1.62.1 mobile WebKit (390 × 844). Browser checks included encrypted backup, wrong password, navigation, mocked prices and Chromium offline reload. WebKit used temporary Debian libraries outside the checkout. Pinned WebKit, physical devices, full recovery/sync stress, release upgrade and rollback remain unverified.

85/85 Node checks passed. Local index.html passed Chromium 1.51.1 and WebKit via Playwright 1.62.1, including encrypted reload. Pinned WebKit remains pending.

87/87 Node checks passed with AXIS_BASELINE_DIR pointing at V89 sources. Synthetic 30,000-row series matched V89 for cent and fractional fees. Browser rerun pending.

87/87 Node checks, desktop Chromium and mobile WebKit smoke passed with the existing Playwright exception. tools/check-gallery.cjs passed widths 320, 375, 812, 1280, light/dark and both chart styles with keyboard selection.

89/89 Node checks including V89 method contract comparison. Desktop Chromium and mobile WebKit smoke passed with the documented version caveat.

89/89 Node checks, Chromium and WebKit smoke passed under the prior version exception. Local 25k transfer history median 37.0 ms vs V89 36.1 ms. The 50k review fixture passed. Generated app.js grew to 1,711,401 bytes, 426,686 gzip.

Node 22.24 passed 89/89 with V89 comparison, mock sync and recovery checks. Playwright 1.51.1 Chromium passed tools/upgrade.cjs including actual worker replacement, offline reload and rollback with saved views and a V1 recovery file readable by V89. AST parity verified after compacting app.js. Pinned full browser run in progress.

89 Node 22 checks and the revised upgrade rehearsal passed. Playwright 1.51.1 Chromium and WebKit passed the full prior candidate before polish. Used isolated Debian 12 WebKit dependencies on this Debian 13 host. Recheck after cleanup.

90 Node 22 checks passed including V89 comparisons. Exact candidate browser and upgrade verification pending.
