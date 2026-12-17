// This module's part of core's daily report (core v0.1.379) - see "A module's
// part of the daily report" in docs/MFF-Core_module-core-api.md. guidamx holds
// no work of its own yet, so it answers null and core lists it under "Nothing
// to report". Once it holds real work, say it here.
module.exports = function registerDailyReport(coreApi) {
  if (!coreApi.registerDailyReport) return;
  // A fault here must never stop the module from loading.
  try {
    coreApi.registerDailyReport(async () => null, { area: 'data' });
  } catch (err) {
    console.error('guidamx: daily report not registered:', err);
  }
};
