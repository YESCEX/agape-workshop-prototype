/* 信徒 App v12 · 我的认领履约、恩典角商家供货、售后。演示用户：示例 · 陈恩慈。 */
(function () {
  const S = window.SAG_SUPPLY;
  const ME = { role: 'believer', partyId: 'me', name: '示例 · 陈恩慈', parishId: 's-syd' };
  const UI = { view: 'claims', id: '' };
  function db() { return S.load(); }
  function toast(t) {
    const n = document.getElementById('toast');
    n.textContent = t; n.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { n.classList.remove('show'); }, 2200);
  }
  function mineLine(o) { return (o.lines || []).find(function (l) { return l.whoId === 'me'; }); }
  function myOrders(d, kind) {
    return d.orders.filter(function (o) { return mineLine(o) && (!kind || o.kind === kind); });
  }
  function go(view, id) {
    UI.view = view; UI.id = id || '';
    const hash = id ? '#/' + view + '/' + id : '#/' + view;
    if (location.hash !== hash) location.hash = hash;
    render();
  }
  function readHash() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const views = ['claims', 'grace', 'after', 'me', 'order'];
    if (p[0] === 'order' && p[1]) { UI.view = 'order'; UI.id = decodeURIComponent(p[1]); return; }
    if (views.indexOf(p[0]) >= 0) { UI.view = p[0]; UI.id = ''; return; }
    UI.view = 'claims';
  }
  function stepsHtml(prog) {
    return '<div class="steps">' + prog.steps.map(function (st, i) {
      const cls = prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '';
      const sub = prog.cur > i ? '已完成' : prog.cur === i ? '当前' : '未到';
      return '<div class="st ' + cls + '"><i class="dot"></i><div><b>' + st.label + '</b><span>' + sub + '</span></div></div>';
    }).join('') + '</div>';
  }
  function cardList(orders) {
    if (!orders.length) return '<div class="card">这里还没有你的记录。</div>';
    return orders.map(function (o) {
      const ln = mineLine(o);
      const open = S.openAftersale(db(), o.id);
      return '<button class="row" data-open="' + o.id + '"><img alt="" src="' + S.asset(o.img, 'app') + '"><div><b>' + S.esc(o.title) + '</b><small>' + S.esc(o.id) + ' · ' + S.esc(S.partyName(o.vendorId)) + '</small><small style="margin-top:6px"><span class="tag ' + S.tone(o.status) + '">' + S.esc(S.statusLabel(o)) + '</span> <span class="tag">' + S.esc(S.lineLabel(ln.lineStatus)) + '</span>' + (open ? ' <span class="tag terra">售后处理中</span>' : '') + '</small></div></button>';
    }).join('');
  }
  function orderPage(d) {
    const o = S.orderById(d, UI.id);
    const ln = o && mineLine(o);
    if (!o || !ln) return '<div class="card">这张单不在陈恩慈的记录里。<button class="btn" data-go="claims">回我的认领</button></div>';
    const prog = o.kind === 'origin' ? S.originProgress(o) : S.merchantProgress(o);
    const cases = S.casesOf(d, o.id).filter(function (c) { return c.applicant === ME.name || ln; });
    const acts = S.actionsFor(d, o, ME);
    const grace = ln.agp ? ('奉献 ' + S.agp(ln.agp) + ' → 恩典金 ' + S.num(ln.grc) + ' GRC，圣爱果 ' + S.num(ln.fruit)) : ('消耗恩典金 ' + S.num(ln.grc) + ' GRC');
    return '<div class="hero"><img alt="" src="' + S.asset(o.img, 'app') + '"><div><span class="tag">' + (o.kind === 'origin' ? '宣教好物认领' : '恩典角 · 商家供货') + '</span><b>' + S.esc(o.title) + '</b><span>' + S.esc(S.statusLabel(o)) + '</span></div></div>'
      + '<div class="card"><h2>我的这一份</h2><p>' + ln.qty + ' ' + S.esc(o.unit) + ' · 领取码 <code>' + S.esc(ln.code) + '</code></p><p>' + grace + '</p><p class="comp">恩典金（GRC）仅可兑换实物，不可提现、不可转让。</p><span class="tag ' + (ln.lineStatus === 'picked' || ln.lineStatus === 'verified' ? 'sage' : ln.lineStatus === 'damaged' ? 'terra' : '') + '">' + S.esc(S.lineLabel(ln.lineStatus)) + '</span></div>'
      + '<div class="card"><h2>' + (o.kind === 'origin' ? '履约进度' : '到货与领取') + '</h2>' + (o.pathPending ? '<div class="note"><span class="pend">待定</span> 商家货送到牧区，还是到商家自己的分发节点，还没定。这里按其中一条演示路径显示。</div>' : '') + (prog.hint ? '<div class="note">' + S.esc(prog.hint) + '</div>' : '') + stepsHtml(prog)
      + (o.customs && o.customs.exception ? '<div class="note">' + S.esc(o.customs.exception) + '</div>' : '')
      + (o.partial ? '<div class="note">部分到货 ' + o.partial.arrived + ' / ' + o.partial.total + '。未到的部分怎么领，待定。</div>' : '')
      + (o.damage ? '<div class="note">破损 ' + o.damage.qty + '：' + S.esc(o.damage.note) + '</div>' : '')
      + '</div>'
      + '<div class="card"><h2>供货方</h2><p>' + S.esc(S.vendorTypeLabel(o.vendorType)) + ' · ' + S.esc(S.partyName(o.vendorId)) + '</p><p class="comp">同工机构/产地节点：演示，尚未签约</p>' + (o.tracking ? '<p>物流 ' + S.esc(o.courier) + ' ' + S.esc(o.tracking) + '</p>' : '') + '<p class="comp"><a href="../admin/v7.html#/order/' + o.id + '">牧区后台 v7 的同一张单</a>' + (o.kind === 'merchant' ? ' · <a href="../merchant/#/order/' + o.id + '">商家端</a>' : '') + '</p></div>'
      + '<div class="card"><h2>售后 / 退换</h2>' + (cases.length ? cases.map(function (c) { return '<p><b>' + c.id + '</b> ' + S.esc(S.AS_TYPE[c.type]) + ' · ' + S.esc(S.AS_STATUS[c.status]) + '<br>' + S.esc(c.title) + (c.resolution ? '<br><span class="comp">' + S.esc(c.resolution) + '</span>' : '') + '</p>'; }).join('') : '<p class="comp">还没有申请。</p>')
      + (acts.some(function (a) { return a.id === 'apply_as'; }) ? '<form data-as="' + o.id + '"><label class="field">类型<select class="input" name="type"><option value="exchange">退换</option><option value="resend">补发</option><option value="partial">部分到货</option></select></label><label class="field">数量<input class="input" name="qty" type="number" min="1" value="1"></label><label class="field">说明<textarea class="input" name="note" placeholder="例如花色不符、破损、少到"></textarea></label><p class="comp">谁来终裁、补发运费谁出：待定。提交后牧区后台能看到同一单号。</p><button class="btn primary">提交申请</button></form>' : '')
      + '</div>';
  }
  function claims(d) {
    return '<p class="verse">' + S.esc(S.VERSE) + '<br><span style="font-size:12px">' + S.esc(S.VERSE_REF) + '</span></p>'
      + '<div class="note">我的认领只保留节点认领，没有零售商城。进度和牧区后台、商家端用的是同一批演示单。</div>'
      + cardList(myOrders(d, 'origin'));
  }
  function grace(d) {
    return '<div class="note"><span class="pend">待定</span> 合作商家的货由谁下单、送到牧区还是商家门店，还没定。下面是陈恩慈已经用恩典金兑换的两条演示。</div>'
      + cardList(myOrders(d, 'merchant'))
      + '<p class="comp">恩典金（GRC）仅可兑换实物，不可提现、不可转让。约 10 GRC ≈ 1 AGP 只是兑换口径，不是商家合同价。</p>';
  }
  function after(d) {
    const ids = myOrders(d).map(function (o) { return o.id; });
    const cases = d.aftersales.filter(function (c) { return ids.indexOf(c.orderId) >= 0; });
    if (!cases.length) return '<div class="card">还没有售后。</div>';
    return cases.map(function (c) {
      const o = S.orderById(d, c.orderId);
      return '<button class="row" data-open="' + c.orderId + '"><img alt="" src="' + S.asset(o.img, 'app') + '"><div><b>' + S.esc(S.AS_TYPE[c.type]) + ' · ' + S.esc(c.id) + '</b><small>' + S.esc(c.title) + '</small><small><span class="tag ' + (c.status === 'done' ? 'sage' : 'terra') + '">' + S.esc(S.AS_STATUS[c.status]) + '</span></small></div></button>';
    }).join('') + '<p class="comp">终裁规则待定。处理结果会写回同一张供货单。</p>';
  }
  function me() {
    return '<div class="card"><h2>示例 · 陈恩慈</h2><p>悉尼恩典堂 · 演示会友</p><p class="comp">本页是 App v12，只做认领履约。完整 App v11 仍在 <a href="./index.html">/app/</a>。</p><button class="btn" data-reset>重置演示数据</button></div>'
      + '<div class="card"><h2>必须一直看见的话</h2>' + S.COMPLIANCE.map(function (c) { return '<p class="comp">· ' + S.esc(c) + '</p>'; }).join('') + '</div>'
      + '<div class="card"><h2>另外两端</h2><p><a href="../admin/v7.html">牧区后台 v7</a><br><a href="../merchant/">合作商家端</a></p><p class="comp">请用同一个网站打开，三端才看得到彼此刚改的状态。</p></div>';
  }
  function render() {
    const d = db();
    const titles = { claims: '我的认领', grace: '恩典角', after: '售后', me: '我的', order: '供货进度' };
    let body = '';
    if (UI.view === 'claims') body = claims(d);
    else if (UI.view === 'grace') body = grace(d);
    else if (UI.view === 'after') body = after(d);
    else if (UI.view === 'me') body = me();
    else body = orderPage(d);
    const back = UI.view === 'order' ? '<button data-back aria-label="返回">←</button>' : '';
    const tab = function (id, label) { return '<button data-go="' + id + '"' + (UI.view === id ? ' class="on"' : '') + '>' + label + '</button>'; };
    document.getElementById('phone').innerHTML = '<header class="top">' + back + '<h1>' + titles[UI.view] + '</h1></header><main>' + body + '<p class="comp">演示，未上链</p></main><nav class="tab">' + tab('claims', '认领') + tab('grace', '恩典角') + tab('after', '售后') + tab('me', '我的') + '</nav>';
  }
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-go],[data-open],[data-back],[data-reset]');
    if (!t) return;
    if (t.hasAttribute('data-back')) {
      const o = S.orderById(db(), UI.id);
      go(o && o.kind === 'merchant' ? 'grace' : 'claims');
      return;
    }
    if (t.hasAttribute('data-go')) return go(t.getAttribute('data-go'));
    if (t.hasAttribute('data-open')) return go('order', t.getAttribute('data-open'));
    if (t.hasAttribute('data-reset')) { S.reset(); toast('已恢复初始演示数据'); render(); }
  });
  document.addEventListener('submit', function (e) {
    const form = e.target.closest('[data-as]');
    if (!form) return;
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data.orderId = form.getAttribute('data-as');
    const d = db();
    const res = S.apply(d, ME, 'apply_as', data);
    if (!res.ok) toast(res.error);
    else { S.save(d); toast('已提交，牧区后台能看到'); render(); }
  });
  window.addEventListener('hashchange', function () { readHash(); render(); });
  window.addEventListener('focus', render);
  window.addEventListener('storage', function (e) { if (e.key === S.KEY) render(); });
  readHash();
  render();
})();
