/* 手机 App 壳：固定顶栏和底栏，页面从右侧推进，左缘滑回，底部弹层升起，下拉只出现刷新指示。 */
(function () {
  const phone = document.createElement('div');
  phone.className = 'phone';
  phone.innerHTML = '<div class="splash"><img alt="" src="../app/img/brand-180.png"><b>圣爱工坊</b><small>VERITAS CARITAS</small></div><div class="stage"></div><nav class="tabs" aria-label="底部导航"></nav><div class="sheet-layer"><div class="scrim"></div><div class="sheet"><div class="grab"></div><div class="sheet-body"></div></div></div><div class="toast" role="status"></div>';
  document.body.appendChild(phone);

  const stage = phone.querySelector('.stage');
  const tabsEl = phone.querySelector('.tabs');
  const layer = phone.querySelector('.sheet-layer');
  const sheet = phone.querySelector('.sheet');
  const toastEl = phone.querySelector('.toast');
  const stack = [];
  let tabs = [];
  let renderScreen = function () { return ''; };
  let sheetCloser = null;
  let animating = false;

  function hideToast() {
    clearTimeout(toast._t);
    toastEl.classList.remove('show');
  }
  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(hideToast, 2000);
  }

  function icon(name) {
    const paths = {
      home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M7 10.5V20h10v-9.5"/>',
      people: '<circle cx="9" cy="8" r="2.4"/><path d="M4.5 18c.4-2.4 2.2-4 4.5-4s4.1 1.6 4.5 4"/><circle cx="16.5" cy="9" r="2"/><path d="M15 18c.3-1.8 1.5-3.2 3.4-3.6"/>',
      pray: '<path d="M12 20s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8z"/>',
      book: '<path d="M12 6.2C10.2 4.8 7.8 4.2 4.5 4.2v13.2c3.3 0 5.7.6 7.5 2 1.8-1.4 4.2-2 7.5-2V4.2C16.2 4.2 13.8 4.8 12 6.2z"/><path d="M12 6.2v13.2"/>',
      heart: '<path d="M12 20s-6.5-4-6.5-8.2A3.6 3.6 0 0 1 12 9a3.6 3.6 0 0 1 6.5 2.8C18.5 16 12 20 12 20z"/>',
      me: '<circle cx="12" cy="8" r="3"/><path d="M5 19c.8-3 3.2-5 7-5s6.2 2 7 5"/>',
      box: '<path d="M3 8 12 4l9 4-9 4z"/><path d="M3 8v8l9 4 9-4V8"/>',
      coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.6 3.1 3 7 3s7-1.4 7-3V7"/><path d="M5 12v4c0 1.6 3.1 3 7 3s7-1.4 7-3v-4"/>',
      more: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',
      back: '<path d="M15 5 8 12l7 7"/>',
      scan: '<path d="M4 8V5h3M16 5h3v3M20 16v3h-3M8 19H5v-3M4 12h16"/>',
      route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
      chart: '<path d="M5 19V9M12 19V5M19 19v-7"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || paths.more) + '</svg>';
  }

  function current() { return stack[stack.length - 1]; }

  function paintTabs() {
    const cur = current();
    const hide = cur && cur.detail;
    tabsEl.style.display = hide ? 'none' : 'grid';
    tabsEl.innerHTML = tabs.map(function (t) {
      const on = cur && !cur.detail && cur.tab === t.id;
      return '<button class="tab' + (on ? ' on' : '') + '" data-tab="' + t.id + '">' + icon(t.icon) + '<span>' + t.label + '</span></button>';
    }).join('');
  }

  function screenEl(item, mode) {
    const el = document.createElement('section');
    el.className = 'screen' + (item.detail ? ' detail' : '') + (mode === 'enter' ? ' enter' : '');
    el.dataset.page = item.name || '';
    const back = item.detail ? '<button class="iconbtn" data-back aria-label="返回">' + icon('back') + '</button>' : '<span></span>';
    const over = item.hero ? ' over' : '';
    el.innerHTML = '<header class="top' + over + '"><div class="top-left">' + back + '</div><h1>' + (item.title || '') + '</h1><div class="top-right"></div></header><div class="ptr"><i></i><span>下拉刷新</span></div><div class="scroll"><div class="body"></div></div>';
    el.querySelector('.body').innerHTML = renderScreen(item);
    bindScroll(el);
    return el;
  }

  function show(mode) {
    const item = current();
    stage.innerHTML = '';
    const top = screenEl(item, '');
    stage.appendChild(top);
    paintTabs();
    if (window.StudioAfterPaint) window.StudioAfterPaint();
  }

  let histLock = false;
  let histReady = false;
  function snap() {
    return { sag: 1, stack: stack.map(function (item) { return Object.assign({}, item); }) };
  }
  function writeHistory(mode) {
    if (!window.history || !history.pushState) return;
    if (mode === 'replace' || !histReady) history.replaceState(snap(), '');
    else history.pushState(snap(), '');
    histReady = true;
  }

  function push(item) {
    if (animating) return;
    hideToast();
    const prev = stage.querySelector('.screen:last-child');
    stack.push(item);
    if (!histLock) writeHistory('push');
    stage.querySelectorAll('.screen.under').forEach(function (node) {
      node.classList.remove('under', 'under-back');
      node.style.display = 'none';
      node.style.transform = '';
    });
    if (prev) {
      prev.classList.add('under');
      prev.style.display = '';
      prev.style.transform = 'translateX(-18%)';
    }
    const top = screenEl(item, 'enter');
    stage.appendChild(top);
    paintTabs();
    if (window.StudioAfterPaint) window.StudioAfterPaint();
    top.classList.add('enter');
    top.style.transition = 'none';
    top.style.transform = 'translateX(100%)';
    void top.offsetWidth;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        top.style.transition = 'transform .46s cubic-bezier(.32,.72,0,1)';
        top.style.transform = 'translateX(0)';
        top.classList.remove('enter');
      });
    });
  }

  function pop(fromHistory) {
    if (stack.length < 2 || animating) return;
    if (!fromHistory && window.history && history.state && history.state.sag) {
      history.back();
      return;
    }
    hideToast();
    const screens = stage.querySelectorAll('.screen');
    const top = screens[screens.length - 1];
    const under = screens[screens.length - 2];
    animating = true;
    if (top) {
      top.classList.add('leaving');
      top.style.transition = 'transform .46s cubic-bezier(.32,.72,0,1)';
      top.style.transform = 'translateX(100%)';
      if (under) {
        under.style.display = '';
        under.classList.add('under', 'under-back');
        under.style.transform = 'translateX(0)';
      }
      setTimeout(function () {
        stack.pop();
        if (top.parentNode) top.parentNode.removeChild(top);
        if (under) {
          under.classList.remove('under', 'under-back');
          under.style.transform = '';
          under.style.display = '';
        }
        const left = stage.querySelectorAll('.screen');
        if (left.length > 1) {
          const nextUnder = left[left.length - 2];
          nextUnder.style.display = '';
          nextUnder.classList.add('under');
          nextUnder.style.transform = 'translateX(-18%)';
        }
        animating = false;
        paintTabs();
        if (window.StudioAfterPaint) window.StudioAfterPaint();
      }, 460);
    } else {
      stack.pop();
      animating = false;
      show('pop');
    }
  }

  function goTab(id, replace) {
    hideToast();
    const tab = tabs.find(function (t) { return t.id === id; }) || tabs[0];
    stack.length = 0;
    stack.push({ tab: tab.id, name: tab.root, title: tab.title, hero: !!tab.hero });
    show('tab');
    if (!histLock) writeHistory(replace ? 'replace' : 'push');
  }

  function confirmSheet(opt) {
    const verb = opt.verb || '确认';
    openSheet(
      '<h2>确认' + verb + '？</h2><p>' + (opt.body || '') + '</p><p class="fine" style="padding-left:0">' + (opt.undo || '确认后按演示记录，不能在本页撤销。') + '</p>'
      + '<div class="acts"><button class="linebtn" data-sheet-back>返回</button><button class="goldbtn" data-sheet-go>' + verb + '</button></div>',
      function (box) {
        box.querySelector('[data-sheet-back]').onclick = function () { closeSheet(); };
        box.querySelector('[data-sheet-go]').onclick = function () {
          closeSheet();
          if (opt.onYes) opt.onYes();
        };
      }
    );
  }

  function openSheet(html, onReady) {
    sheet.querySelector('.sheet-body').innerHTML = html;
    sheet.classList.remove('drag');
    sheet.style.transition = 'none';
    sheet.style.transform = 'translateY(110%)';
    layer.classList.add('open');
    void sheet.offsetHeight;
    sheet.style.transition = 'transform .48s cubic-bezier(.32,.72,0,1)';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { sheet.style.transform = 'translateY(0)'; });
    });
    if (onReady) onReady(sheet);
  }

  function closeSheet() {
    sheet.style.transition = 'transform .28s cubic-bezier(.32,.72,0,1)';
    sheet.style.transform = 'translateY(110%)';
    layer.classList.add('closing');
    setTimeout(function () {
      layer.classList.remove('open', 'closing');
      sheet.style.transform = '';
      sheet.style.transition = '';
      if (sheetCloser) { const fn = sheetCloser; sheetCloser = null; fn(); }
    }, 280);
  }

  function bindScroll(el) {
    const sc = el.querySelector('.scroll');
    const ptr = el.querySelector('.ptr');
    let y0 = 0, pulling = false, dist = 0, armed = false;
    function start(y) {
      if (sc.scrollTop > 0) return;
      y0 = y;
      pulling = true;
      dist = 0;
      armed = false;
    }
    function move(y) {
      if (!pulling) return;
      dist = y - y0;
      if (dist > 12 && sc.scrollTop <= 0) {
        armed = true;
        sc.classList.add('pulling');
        sc.scrollTop = 0;
        ptr.classList.add('show');
        ptr.querySelector('span').textContent = dist > 64 ? '松开刷新' : '下拉刷新';
      }
    }
    function end() {
      if (!pulling) return;
      pulling = false;
      if (armed && dist > 64) {
        ptr.classList.add('show', 'spin');
        ptr.querySelector('span').textContent = '正在刷新';
        setTimeout(function () {
          el.querySelector('.body').innerHTML = renderScreen(current());
          ptr.classList.remove('show', 'spin');
          sc.classList.remove('pulling');
          if (window.StudioAfterPaint) window.StudioAfterPaint();
          toast('已刷新');
        }, 560);
      } else {
        ptr.classList.remove('show');
        sc.classList.remove('pulling');
      }
      armed = false;
    }
    sc.addEventListener('touchstart', function (e) { start(e.touches[0].clientY); }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      move(e.touches[0].clientY);
      if (armed && e.cancelable) e.preventDefault();
    }, { passive: false });
    sc.addEventListener('touchend', end);
    sc.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return;
      start(e.clientY);
    });
    sc.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || !pulling) return;
      move(e.clientY);
    });
    sc.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'touch') return;
      end();
    });
  }

  let sx = 0, sy = 0, tracking = false;
  phone.addEventListener('touchstart', function (e) {
    const t = e.touches[0];
    if (t.clientX > 28 || stack.length < 2 || layer.classList.contains('open')) return;
    sx = t.clientX; sy = t.clientY; tracking = true;
  }, { passive: true });
  phone.addEventListener('touchmove', function (e) {
    if (!tracking) return;
    const t = e.touches[0];
    const dx = t.clientX - sx;
    if (Math.abs(t.clientY - sy) > 40 && dx < 24) { tracking = false; return; }
    const top = stage.querySelector('.screen:last-child');
    if (top && dx > 0) {
      top.classList.add('drag');
      top.style.transform = 'translateX(' + dx + 'px)';
    }
  }, { passive: true });
  phone.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    const dx = e.changedTouches[0].clientX - sx;
    const top = stage.querySelector('.screen:last-child');
    if (top) { top.classList.remove('drag'); top.style.transform = ''; }
    if (dx > 80) pop(false);
  });

  let sheetY = 0, sheetDrag = false;
  sheet.addEventListener('touchstart', function (e) {
    if (sheet.scrollTop > 0) return;
    sheetY = e.touches[0].clientY;
    sheetDrag = true;
  }, { passive: true });
  sheet.addEventListener('touchmove', function (e) {
    if (!sheetDrag) return;
    const dy = e.touches[0].clientY - sheetY;
    if (dy > 0) {
      sheet.classList.add('drag');
      sheet.style.transition = 'none';
      sheet.style.transform = 'translateY(' + dy + 'px)';
    }
  }, { passive: true });
  sheet.addEventListener('touchend', function (e) {
    if (!sheetDrag) return;
    sheetDrag = false;
    const dy = e.changedTouches[0].clientY - sheetY;
    sheet.classList.remove('drag');
    if (dy > 70) closeSheet();
    else sheet.style.transform = 'translateY(0)';
  });

  function clearPress() {
    clearTimeout(clearPress._t);
    clearPress._t = setTimeout(function () {
      phone.querySelectorAll('.is-press').forEach(function (n) { n.classList.remove('is-press'); });
    }, 220);
  }
  function markPress(e) {
    const b = e.target.closest('button, a.role, a.old, .card, .face, .row, .pill, .city');
    if (b) b.classList.add('is-press');
  }
  phone.addEventListener('pointerdown', markPress);
  phone.addEventListener('touchstart', markPress, { passive: true });
  phone.addEventListener('pointerup', clearPress);
  phone.addEventListener('pointercancel', clearPress);
  phone.addEventListener('pointerleave', clearPress);

  phone.addEventListener('click', function (e) {
    if (e.target.closest('[data-back]')) { pop(false); return; }
    const tab = e.target.closest('[data-tab]');
    if (tab) { goTab(tab.dataset.tab); return; }
    if (e.target.closest('.scrim')) closeSheet();
  });

  window.addEventListener('popstate', function (e) {
    if (layer.classList.contains('open')) {
      closeSheet();
      if (window.history && history.pushState) history.pushState(snap(), '');
      return;
    }
    const next = e.state && e.state.sag && e.state.stack;
    if (!next || !next.length) return;
    histLock = true;
    if (stack.length > next.length && stack.length > 1) {
      pop(true);
    } else {
      stack.length = 0;
      next.forEach(function (item) { stack.push(item); });
      show('pop');
    }
    histLock = false;
  });

  setTimeout(function () {
    const splash = phone.querySelector('.splash');
    splash.classList.add('hide');
    setTimeout(function () { splash.classList.add('gone'); }, 420);
  }, 1100);

  window.NativeApp = {
    start: function (opt) {
      tabs = opt.tabs;
      renderScreen = opt.render;
      goTab(tabs[0].id, true);
    },
    push: push,
    pop: function () { pop(false); },
    toast: toast,
    hideToast: hideToast,
    sheet: openSheet,
    confirm: confirmSheet,
    closeSheet: closeSheet,
    refresh: function () {
      const body = stage.querySelector('.screen:last-child .body');
      if (body) body.innerHTML = renderScreen(current());
      else show('tab');
      paintTabs();
      if (window.StudioAfterPaint) window.StudioAfterPaint();
    },
    current: current,
    icon: icon
  };
})();
