# V1.0.0 verification

Current application candidate `0d7e05ec24618208e4851cc3ba91fd0cda98c22e` on refactor/axis-v1. Only synthetic fixtures were used. V89 at `5d3fedeccfd7022660e431d1f60371f1c3acfc62` is the comparison and rollback reference.

## GitHub evidence

The service checkpoint 202d185 passed [regression](https://github.com/sebaspozo94/Axis/actions/runs/53303944857) and [browser checks](https://github.com/sebaspozo94/Axis/actions/runs/53303944872). Candidate 0d7e05e passed [regression](https://github.com/sebaspozo94/Axis/actions/runs/53304814552) and [browser checks](https://github.com/sebaspozo94/Axis/actions/runs/53304814549). Verify later test and documentation heads independently.

Earlier application bc80411 passed [regression](https://github.com/sebaspozo94/Axis/actions/runs/53302583290) and [browser checks](https://github.com/sebaspozo94/Axis/actions/runs/53302583194). See [ACCEPTANCE.md](ACCEPTANCE.md) for the complete audit. The local large-upgrade test added 3,000 synthetic entries, checked the encrypted buffer threshold, restored offline and verified the backup on V89. Verify the latest docs-only commit separately.

Earlier draft [PR #129](https://github.com/sebaspozo94/Axis/pull/129) passed [regression](https://github.com/sebaspozo94/Axis/actions/runs/53300249738) and [browser smoke](https://github.com/sebaspozo94/Axis/actions/runs/53300249823) at 522d7ac. That V89 comparison covered 136 changed files. The bc80411 comparison covers 139. The diff whitespace check passed. Confirm subsequent documentation-only heads separately in the PR checks.

## Local evidence

- Clean remote checkout, Node 22.24.0. The deterministic build check passed. Syntax checks passed for root JavaScript, tests, tools, modules and shell scripts.
- 102/102 non-browser checks passed with the two baseline environment variables set. Zero skips and cancellations. Coverage includes transfer postings, owner and account filters, linked income and acquisition, fees and fractional quantities, missing quotes, reimbursements, budget periods, imports, category edits, device preferences, method descriptors and module interfaces.
- The reporting comparison used 2,000 generated rows. Ledger series matched V89 over 30,000 rows for both cent and fractional fees.
- Mocked sync covered concurrent edits and conflicts, read-only connection, write isolation, interrupted upload reconciliation, legacy and compressed formats, second-device adoption, rollback protection and the 6 PM Chicago rule.
- Chromium passed V89 → V1.0.0 → offline reload → V89 at a local /Axis/ path. The service worker changed twice. Ledger content, IDs, saved views, link state and totals matched. Both versions decrypted the candidate recovery point.
- The complete unmodified tests/browser-smoke.cjs passed on desktop Chromium and mobile WebKit with Playwright 1.51.1. It exercised the local index entry, vault creation, setup, navigation, desktop and mobile layouts, themes, chart selection, household and investment workflows, OCR, fresh-context encrypted backup restore, wrong-password rejection and Chromium offline reload.
- The isolated gallery passed 320, 375, 812 and 1280 px widths, both themes, both distribution styles and keyboard selection. The three 375 × 812 reference views were reviewed against the approved PDF using simulated Dec 22 data.
- Local timing is informational. The transfer benchmark checks 365 daily snapshots over 25,000 transfers. The first candidate median was 20.0 ms. A second comparison measured 37.8 ms on V89 and 31.7 ms on the candidate. The 50,000-row review assertions passed. In that comparison month filtering took 15.3 ms versus 10.9 ms on V89. Timing varied across runs and does not establish an overall speedup.

## Reproduce

Use a full clone containing V89. Set up a temporary baseline outside the checkout. The tests below must run against locally generated data. Do not point browser tests at production.

```bash
set -e
export AXIS_BASELINE_DIR="$(mktemp -d)"
git archive 5d3fedeccfd7022660e431d1f60371f1c3acfc62 | tar -x -C "$AXIS_BASELINE_DIR"
export AXIS_V89_FIXTURE="$AXIS_BASELINE_DIR/finance.js"
export AXIS_PREVIEW_DIR="$(mktemp -d)"
node tools/build.cjs --check
for file in *.js tests/*.cjs tools/*.cjs src/**/*.cjs src/shell/*.js src/vault.cjs; do node --check "$file"; done
node --test --test-reporter=spec $(find tests -maxdepth 1 -name '*.cjs' ! -name browser-smoke.cjs)
npm install --no-save --no-package-lock playwright@1.51.1
npx playwright install --with-deps chromium webkit
node tools/check-gallery.cjs
node tools/upgrade.cjs
node tests/browser-smoke.cjs
node benchmarks/history.cjs
node benchmarks/review.cjs
```

Without the environment variables, the ordinary suite verifies internal consistency and skips independent V89 reference branches. The upgrade tool requires a baseline.

## Browser environment

The initial Playwright 1.51.1 download selected an incompatible Ubuntu build on Debian 13. Early mobile smoke runs used Playwright 1.62.1. For final verification, Playwright 1.51.1 used the Debian 12 WebKit 2140 build and local compatibility libraries on Debian 13. These host-only dependencies are outside the repository. Prefer a natively supported host for CI.

## Release gates still separate

Mobile testing uses emulation. Physical devices, live financial providers, real vaults, production sync and deployed Pages are outside this verification. The reviewed pull request, CI for its exact head and explicit release approval must precede any merge. Recheck the deployed shell and cache only after authorized release.

## Earlier pre-release optimization review

GitHub draft PR #129 ran both checks successfully at 570b4a9. The optimization rerun passed 91 local Node checks including the single-pass merchant index fixture. The clean checkout passed both benchmark assertion sets. The transfer median was 38.2 ms during concurrent browser testing.

Seven alternating runs of benchmarks/review.cjs at 50,000 rows gave these local medians in milliseconds.

| Workload | V89 | 570b4a9 | Optimized |
| --- | ---: | ---: | ---: |
| Suggestions | 59.0 | 65.2 | 40.4 |
| Duplicate edits | 12.8 | 12.1 | 8.2 |
| Statement matching including input preparation | 46.0 | 45.9 | 50.4 |
| Twelve monthly filters | 11.0 | 11.2 | 10.4 |

The statement matcher is byte-identical to V89. In a separate 15-run alternating test using prepared rows, matching took 37.2 ms on V89 and 33.1 ms on the candidate. The mixed result gives no clear evidence of a matcher regression or speedup.


## Optional physical-device check (unverified)

1. Use an isolated profile and a trusted local test origin serving the candidate at /Axis/ over HTTPS. Never open the production site for this test. Create disposable synthetic data and leave remote sync disconnected.
2. On iOS Safari and Android Chrome, inspect Dashboard, Activity and Holdings in portrait and landscape. Scroll to the last row, test chart selection and verify the bottom bar clears the safe area.
3. Open Activity and Earnings with the keyboard visible. Check Save and Cancel, fractional amounts, owner filters, dark mode and larger system text. Confirm totals and linked entries after reopening.
4. After the worker controls the page, reload offline. Reconnect and restore a synthetic encrypted backup in a second empty test profile. Compare totals, links and IDs. Record model, OS, browser, commit and any failures. Never clear a real profile.

Run node benchmarks/browser.cjs with AXIS_BASELINE_DIR set as above. Set SIZES='[0,50000,0,50000,0,50000]' for three pairs per viewport. Use AXIS_LARGE_UPGRADE=1 with node tools/upgrade.cjs without AXIS_PREVIEW_DIR for a separate recovery test above the large-buffer threshold.

tests/workspace.cjs exercises scheduled claims across sessions, offline and hidden states, failure cleanup, live adapter replacement, verification, size limits and restore races. tests/scope.cjs checks independently calculated cents across owners, split posting dates, Savings, Trends, budget and ledger. Run both with node --test.

The expanded gallery exercises Enter and Space on different categories, focus indication, reduced motion, selected state, polite feedback and horizontal overflow in 16 combinations. tests/save-state.cjs checks two UI updates per save, reentry rejection, failed data retention and preservation of paused sync. The extended scope fixture adds fractional holdings, mark dates, fees, dividends and forecasts.


Run node tools/inventory.cjs to emit the complete screen method and repeated CSS property list as JSON. For the optional static analysis, make acorn 8.19.2 and eslint-scope 8.4.0 available outside the checkout, then run node tools/references.cjs. No production dependencies were added.

The follow-up test-only change uses a host-side deadline for worker control and cache checks. The previous Playwright waitForFunction call intermittently failed against V89 CSP. The replacement passed a normal upgrade and two expanded passes without disabling CSP. On later heads check the PR again.
