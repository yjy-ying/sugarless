// Shows startup errors on screen instead of leaving "載入中…" forever.
(function () {
  function show(msg) {
    var stage = document.getElementById('stage');
    if (!stage || window.__sugarlessReady) return;
    stage.innerHTML = '<div style="padding:32px;font-size:16px;line-height:1.6"><p>Sugarless 沒有順利開啟。</p><p style="font-size:13px;word-break:break-all;color:#C23A32">' +
      String(msg).replace(/[<>&]/g, '') + '</p><p>請按 Ctrl+F5 重新整理；還是不行的話，把這段文字截圖給我。</p></div>';
  }
  window.addEventListener('error', function (e) { show(e.message + (e.filename ? ' @ ' + e.filename.split('/').pop() + ':' + e.lineno : '')); });
  window.addEventListener('unhandledrejection', function (e) { show(e.reason && (e.reason.stack || e.reason.message) || e.reason); });
  setTimeout(function () { show('等了 8 秒還沒載入完成（可能是 JavaScript 模組沒有載入，或伺服器沒有回應）。'); }, 8000);
})();
