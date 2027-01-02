# AXIS V1.0.0 candidate

The application is staged on `refactor/axis-v1`. Implementation commit `0d7e05ec24618208e4851cc3ba91fd0cda98c22e` is the reference for verification. Production stays on V89 at `5d3fedeccfd7022660e431d1f60371f1c3acfc62` until Sebastian approves release and the repository checks pass.

Read the [twelve-stage acceptance matrix](ACCEPTANCE.md) before release review. Build and regression success do not resolve every acceptance gap. The strict save latency target is still open.

## Milestones

| Area | Outcome | Commit |
| --- | --- | --- |
| Baseline and safeguards | Script order, cache manifest, dated transfer fixture and V89 baseline | 9252c19 |
| Modular build | Static bundle generation, reporting, views, statements and reference comparisons | fcd1f34 |
| Encrypted data | IndexedDB adapter, optimistic concurrency, device preferences and recovery | 626081f, 5584063 |
| Financial engine | Chronological replay, posting dates, scoped totals, revisions and bounded read caches | f8cbc10 |
| Responsive interface | Shared styles, fields, controls, distribution charts and isolated gallery | d0712b9 |
| Independent screens | 17 screen factories and registration checks | 675746a |
| Domain separation | Reporting, activity, budgeting, planning, investment, transaction, import and provider modules | 80e33d4 |
| Versioning and compatibility | One source for release identifiers and a V89 upgrade and rollback rehearsal | 0814bdc |
| Mobile review | Adjusted Dashboard, Activity and Holdings against the approved PDF | 6086bb4 |
| Cleanup | Editor classes, supporting panels, build-time wiring, unused code removal and public interface checks | 34eb424 |
| Pre-release review | Reduce generated wiring and index import keys in one pass | 522d7ac |
| Acceptance audit | Display storage isolation, configurable defaults, optimized encrypted buffers and paired browser benchmark | bc80411 |
| Service boundaries | Injected sync, recovery, device preferences and cross-report tests | 202d185 |
| Inventory and interaction | Reference and CSS audits, dead calculation removal, single settled save update and keyboard access | 0d7e05e |

## Release boundary

Review TEST_PLAN.md and PROJECT_HANDOFF.md before release. Keep financial data, private repositories and secrets outside this checkout. Do not merge, deploy or change Pages configuration without explicit release approval. Preserve the V89 commit and synthetic rollback fixture.

Future versions use a patch for a small change, a minor increment for a complete main area, and a major increment for a new feature or makeover. Change src/shell/release.json and rebuild as a unit.
Draft PR #129 opened after checking both read-only workflows. The optimization pass removes duplicate factory wiring and repeated merchant normalization. Repeat GitHub checks after each head change.
