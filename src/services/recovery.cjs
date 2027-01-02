"use strict";
module.exports = function recovery(session, services) {
  const {
    storage,
    sessionStore,
    window,
    assertCurrent,
    seal,
    crypto,
    sameRecord,
    readDB,
    storeLocal,
    navigator,
    deviceLock,
    downloadRecord,
  } = services;
  const recoverySlot = storage + ":axis-recovery-v1",
    diagnosticSlot = storage + ":axis-sync-diagnostics-v1",
    backupSlot = storage + ":axis-backup-status-v1";
  async function backupStatus(field) {
    try {
      const prev =
        (await sessionStore("readonly", (o) => o.get(backupSlot))) || {};
      await sessionStore("readwrite", (o) =>
        o.put({ ...prev, [field]: Date.now() }, backupSlot),
      );
    } catch {
      /* status is advisory, never block recovery */
    }
  }
  const recoveryRead = async () =>
    (await sessionStore("readonly", (o) => o.get(recoverySlot))) || [];
  async function checkpoint(force = false) {
    if (!session.key || !session.vault.data) throw Error("Locked");
    const points = await recoveryRead(),
      now = Date.now();
    if (!force && !window.AxisReliability.due(points, now)) return;
    await assertCurrent();
    const record = await seal(session.vault.data, session.key, session.salt);
    const point = { id: crypto.randomUUID(), createdAt: now, record };
    await sessionStore("readwrite", (o) =>
      o.put(window.AxisReliability.append(points, point), recoverySlot),
    );
  }
  let recoveryWarning = "";
  async function autoCheckpoint() {
    try {
      await checkpoint();
      recoveryWarning = "";
    } catch {
      recoveryWarning =
        "Automatic recovery point could not be saved. Export an encrypted backup.";
    }
  }
  async function recordSync(ok, error) {
    try {
      const old = await sessionStore("readonly", (o) => o.get(diagnosticSlot));
      await sessionStore("readwrite", (o) =>
        o.put(
          window.AxisReliability.syncResult(old, ok, Date.now(), error),
          diagnosticSlot,
        ),
      );
    } catch {}
  }
  return {
    backupStatus,
    recordSync,
    checkpoint,
    autoCheckpoint,
    api: {
      async recoveryInfo() {
        if (!session.key || session.locking) throw Error("Locked");
        return {
          points: (await recoveryRead()).map(({ id, createdAt }) => ({
            id,
            createdAt,
          })),
          warning: recoveryWarning,
          sync: await sessionStore("readonly", (o) => o.get(diagnosticSlot)),
          backup: await sessionStore("readonly", (o) => o.get(backupSlot)),
          current: sameRecord(await readDB(), storeLocal.expectedRecord),
          crossTabLock: !!navigator.locks?.request,
          pending: session.meta
            ? !window.FolioSync.eq(
                window.FolioSync.clean(session.vault.data),
                session.meta.base,
              )
            : null,
        };
      },
      markBackupVerified() {
        return backupStatus("verifiedAt");
      },
      createRecovery() {
        if (!session.key || session.locking)
          return Promise.reject(Error("Locked"));
        const task = session.queue
          .catch(() => {})
          .then(() =>
            deviceLock(async () => {
              await checkpoint(true);
              recoveryWarning = "";
            }),
          );
        session.queue = task;
        return task;
      },
      async downloadRecovery(id) {
        if (!session.key || session.locking) throw Error("Locked");
        const point = (await recoveryRead()).find((p) => p.id === id);
        if (!point || !session.key || session.locking)
          throw Error("Recovery point unavailable");
        downloadRecord(
          point.record,
          "axis-recovery-" +
            new Date(point.createdAt).toISOString().replace(/[:.]/g, "-") +
            ".json",
        );
      },
    },
  };
};
