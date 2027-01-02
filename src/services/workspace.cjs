"use strict";
// Resolve the live vault per operation so lock, unlock and replacement cannot
// leave an adapter bound to a previous session.
module.exports = function createWorkspace({
  getVault,
  getSync,
  clock183,
  syncHours,
  iso,
  axis66BackupLimit,
  storage,
  online,
  visible,
  now = () => Date.now(),
}) {
  function slot183(now) {
    const p = Object.fromEntries(
      clock183.formatToParts(now).map((x) => [x.type, x.value]),
    );
    if (p.minute !== "00" || !syncHours.includes(Number(p.hour))) return "";
    const date = [p.year, p.month, p.day].join("-");
    return p.hour === "18" ? date : date + "T" + p.hour;
  }
  function claim183(app) {
    const day = slot183(now()),
      key = "axis:scheduled-sync:chicago";
    if (!day || app.daily183 === day) return false;
    try {
      if (storage().getItem(key) === day) return false;
      storage().setItem(key, day);
    } catch {}
    app.daily183 = day;
    return true;
  }

  async function synchronize(app, opts, scheduled = false) {
    if (
      !app.alive ||
      app.saving ||
      app.quoteBusy ||
      app.state.quotePreview ||
      app.state.modal ||
      app.state.exchangePreview ||
      app.state.accountReview ||
      (!opts && (!getVault().linked() || !visible() || !online()))
    )
      return;
    if (!claim183(app) && scheduled) return;
    app.saving = true;
    app.setState({ busy: true, syncStatus: "Syncing…" });
    try {
      let data = await getVault().sync(opts, (status) => {
        if (app.alive) app.setState({ syncStatus: status });
      });
      if (app.alive)
        app.setState({
          data,
          syncStatus: "Synced · " + new Date().toLocaleTimeString(),
        });
      return true;
    } catch (e) {
      if (app.alive) app.setState({ syncStatus: "Sync paused · " + e.message });
    } finally {
      app.saving = false;
      if (app.alive) app.setState({ busy: false });
    }
  }
  async function read(file, password) {
    if (file.size > axis66BackupLimit)
      throw Error("Backup exceeds the 100 MB file limit.");
    return getVault().readBackup(JSON.parse(await file.text()), password);
  }
  async function restore(app, base, file, pass) {
    const data = await read(file, pass);
    if (getVault().linked() || app.state.data !== base || app.saving)
      throw Error(
        "Workspace changed during verification. Nothing was restored. Reopen recovery and try again.",
      );
    await app.save(data, { forceRecovery: true, requireUnlinked: true });
  }
  async function verify(file, password) {
    const data = await read(file, password),
      current = getVault().data;
    if (!current) throw Error("Vault locked.");
    const result = {
      accounts: data.accounts.length,
      activities: data.transactions.filter((t) => t.type !== "price").length,
      prices: data.transactions.filter((t) => t.type === "price").length,
      same: getSync().eq(getSync().clean(data), getSync().clean(current)),
      date: iso(),
    };
    await getVault().markBackupVerified?.();

    return result;
  }
  const api = { synchronize, restore, verify, slot183 };
  // Expose only UI operations. Resolve optional methods lazily on older sessions.
  for (const name of [
    "syncFormat",
    "linked",
    "lock",
    "backup",
    "receipt18",
    "marketPrefs",
    "saveMarketPrefs",
    "navigation49",
    "changeNavigation49",
    "transactionTemplates",
    "changeTransactionTemplates",
    "monthlyChecklist",
    "changeMonthlyChecklist",
    "activityViews",
    "changeActivityViews",
    "recoveryInfo",
    "paymentReviews",
    "changePaymentReview",
    "csvMaps69",
    "saveCsvMap69",
    "createRecovery",
    "downloadRecovery",
    "previewConflicts",
  ]) {
    Object.defineProperty(api, name, {
      get() {
        const vault = getVault();
        return vault[name]?.bind(vault);
      },
    });
  }
  for (const name of ["clean", "eq", "testWrite", "testConnection"])
    api[name] = (...args) => getSync()[name](...args);
  return Object.freeze(api);
};
