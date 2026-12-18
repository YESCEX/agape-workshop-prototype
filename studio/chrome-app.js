/* 信徒 App 新版只加一处回入口。路由和页面仍走 v12。 */
(function () {
  document.documentElement.classList.add('studio-app');
  const home = (window.STUDIO && STUDIO.home) || 'index.html';

  function pin() {
    document.querySelectorAll('.navbar .nb-r').forEach(function (slot) {
      if (slot.querySelector('.studio-home')) return;
      const a = document.createElement('a');
      a.className = 'studio-home';
      a.href = home;
      a.textContent = '各端';
      slot.insertBefore(a, slot.firstChild);
    });
  }

  pin();
  const stage = document.getElementById('stage');
  if (stage && window.MutationObserver) {
    new MutationObserver(pin).observe(stage, { childList: true, subtree: true });
  }
})();
