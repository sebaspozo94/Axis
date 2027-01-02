# AXIS V1.0.0 candidate

The application is staged on `refactor/axis-v1`. Implementation commit `522d7acb4ba8fd1f8b55bf98cbe683f578bbc223` is the reference for verification. Production stays on V89 at `5d3fedeccfd7022660e431d1f60371f1c3acfc62` until Sebastian approves release and the repository checks pass.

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

## Release boundary

Review TEST_PLAN.md and PROJECT_HANDOFF.md before release. Keep financial data, private repositories and secrets outside this checkout. Do not merge, deploy or change Pages configuration without explicit release approval. Preserve the V89 commit and synthetic rollback fixture.

Future versions use a patch for a small change, a minor increment for a complete main area, and a major increment for a new feature or makeover. Change src/shell/release.json and rebuild as a unit.
Draft PR #129 opened after checking both read-only workflows. The optimization pass removes duplicate factory wiring and repeated merchant normalization. Repeat GitHub checks after each head change.

## Acceptance audit in progress

The earlier checkpoint reported regression coverage. It did not establish all twelve acceptance criteria. The current follow-up adds an interactive benchmark, configurable defaults, display storage isolation and large-record round-trip testing. See the forthcoming evidence matrix before any release decision.
