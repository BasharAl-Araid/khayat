// ---------- التشغيل ----------
applyUI();
render();
sync().then(ensureLogoSmall);
window.addEventListener('online', () => sync());
if ('serviceWorker' in navigator) {
  // إذا وصلت نسخة جديدة، يعيد التحميل مرة وحدة حتى تشتغل
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || S.reloadPending) return;
    S.reloadPending = true;
    if ($('#sheetWrap').hidden) location.reload(); // وإذا نموذج مفتوح، ينتظر لحد ما يتسكّر
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  sync();
  // الآيفون يرجّع الصفحة من الذاكرة، فنفحص إذا اكو نسخة جديدة كل ما ينفتح التطبيق
  if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
});
