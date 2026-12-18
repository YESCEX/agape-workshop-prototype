/* 牧区后台 v7 · 在完整 v6 上增加厂商供货。产地牧区仍用牧区管理员。 */
(function () {
  const S = window.SAG_SUPPLY;
  if (!S || typeof VIEWS === 'undefined' || typeof ROLES === 'undefined') return;
  const css = document.createElement('style');
  css.textContent = '.sp-pend{display:inline-flex;border:1px dashed #C2A04E;color:#8A6A2A;border-radius:999px;padding:0 7px;font-size:11px;background:#FFF9EE}.sp-steps{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.sp-step{padding:3px 8px;border-radius:999px;background:#FBF4E2;border:1px dashed #D9C08A;color:#8A6A2A;font-size:12px}.sp-step.on{background:#F6EDD6;border-style:solid;font-weight:600}.sp-step.ok{background:#EEF0DC;border:1px solid #CBD39E;color:#4F6237}';
  document.head.appendChild(css);

  function addRole(id, from, extra) {
    ROLES[id] = Object.assign({}, ROLES[from], extra, { id: id });
    Object.keys(PERMS).forEach(function (m) {
      if (PERMS[m] && PERMS[m][from] != null) PERMS[m][id] = PERMS[m][from];
    });
  }
  addRole('originDal', 'steward', { name: '牧区管理员', person: '示例 · H\'Liên 姊妹', avatar: 'av-zhou', parishId: 'p4', node: 'o-dalat', desc: '郎边产地：接单、备货、分箱、发运' });
  addRole('deaconSgp', 'deacon', { name: '牧区执事', person: '示例 · 黄姊妹', avatar: 'av-liu', parishId: 'p3', node: 's-sgp', desc: '新加坡河畔福音堂：清关异常、部分到货、签收' });
  addRole('deaconTor', 'deacon', { name: '牧区执事', person: '示例 · 何姊妹', avatar: 'av-he', parishId: 'p2', node: 's-tor', desc: '多伦多恩典华人团契：查看已完成的整箱' });

  function actor() {
    const r = role();
    if (!r) return { role: 'platform', partyId: null, name: '平台运营与客服（示例）' };
    if (r.id === 'admin') return { role: 'platform', partyId: null, name: r.person };
    if (r.id === 'steward') return { role: 'origin', partyId: r.node || 'o-bmt', name: r.person };
    if (r.id === 'originDal') return { role: 'origin', partyId: 'o-dalat', name: r.person };
    if (r.id === 'deaconSgp') return { role: 'deacon', partyId: 's-sgp', name: r.person };
    if (r.id === 'deaconTor') return { role: 'deacon', partyId: 's-tor', name: r.person };
    if (r.id === 'deacon') return { role: 'deacon', partyId: r.node || 's-syd', name: r.person };
    return { role: 'pastor', partyId: 's-syd', name: r.person };
  }
  function db() { return S.load(); }
  function a() { return actor(); }
  function todo(d, o) { return S.actionsFor(d, o, a()).filter(function (x) { return x.id !== 'apply_as'; }); }
  function vis(d) { return S.visibleOrders(d, a()); }
  function tag(text, tone) { return '<span class="tag ' + (tone === 'sage' ? 'sage' : tone === 'terra' ? 'terra' : tone === 'umber' ? 'umber' : '') + '">' + esc(text) + '</span>'; }
  function pend(t) { return '<span class="sp-pend">待定' + (t ? ' · ' + esc(t) : '') + '</span>'; }
  const UI = { kind: 'all', q: '', mine: false };

  const MODS = [
    ['sp_home', '供货总览', 'tagi'],
    ['sp_orders', '供货单', 'box'],
    ['sp_review', '审核与转单', 'headset'],
    ['sp_customs', '清关与异常', 'truck'],
    ['sp_receive', '签收与破损', 'scan'],
    ['sp_after', '供货售后', 'undo'],
    ['sp_settle', '结汇对账', 'coin'],
    ['sp_open', '供货待定', 'doc']
  ];
  MODS.forEach(function (m) {
    PERMS[m[0]] = { admin: 'edit', senior: 'view', leader: 'view', missionary: 'none', pioneer: 'none', steward: 'edit', deacon: 'edit', elder: 'view', originDal: 'edit', deaconSgp: 'edit', deaconTor: 'edit' };
  });
  PERMS.sp_order = PERMS.sp_orders;
  const gi = MENU.findIndex(function (g) { return g.group.indexOf('节点协作') >= 0; });
  MENU.splice(gi < 0 ? MENU.length : gi + 1, 0, {
    group: '厂商供货',
    items: MODS.map(function (m) { return { id: m[0], label: m[1], icon: m[2] }; })
  });
  MENU.forEach(function (g) {
    g.items.forEach(function (x) { MOD_LABEL[x.id] = x.label; MOD_GROUP[x.id] = g.group; });
  });
  MOD_LABEL.sp_order = '供货单';
  MOD_GROUP.sp_order = '厂商供货';

  const _badge = badgeFor;
  badgeFor = function (id) {
    const d = db();
    const rows = vis(d);
    if (id === 'sp_home') return rows.filter(function (o) { return todo(d, o).length; }).length;
    if (id === 'sp_review') return rows.filter(function (o) { return o.status === 'review' || o.status === 'rejected'; }).length;
    if (id === 'sp_customs') return rows.filter(function (o) { return o.status === 'customs_hold' || o.status === 'partial'; }).length;
    if (id === 'sp_after') return d.aftersales.filter(function (c) { return c.status === 'open' && rows.some(function (o) { return o.id === c.orderId; }); }).length;
    return _badge(id);
  };

  function moneyOf(o) {
    if (o.kind === 'merchant') return (o.price.grc ? S.num(o.price.grc) + ' GRC / ' + esc(o.unit) + ' ' : '') + pend('合同价');
    return '销货价 ' + S.agp(o.price.sale) + ' · 结汇 ' + S.agp(o.price.pay) + ' / ' + esc(o.unit);
  }
  function listFor(view) {
    let rows = vis(db());
    if (view === 'sp_review') rows = rows.filter(function (o) { return ['review', 'returned', 'rejected', 'accept'].indexOf(o.status) >= 0; });
    if (view === 'sp_customs') rows = rows.filter(function (o) { return ['shipped', 'customs', 'customs_hold', 'port', 'partial'].indexOf(o.status) >= 0 && (o.kind === 'origin' || o.customs.needed !== false); });
    if (view === 'sp_receive') rows = rows.filter(function (o) { return ['receive', 'partial', 'sunday'].indexOf(o.status) >= 0 || o.damage; });
    if (view === 'sp_after') {
      const ids = db().aftersales.map(function (c) { return c.orderId; });
      rows = rows.filter(function (o) { return ids.indexOf(o.id) >= 0; });
    }
    if (UI.kind === 'origin') rows = rows.filter(function (o) { return o.kind === 'origin'; });
    if (UI.kind === 'merchant') rows = rows.filter(function (o) { return o.kind === 'merchant'; });
    if (UI.mine) rows = rows.filter(function (o) { return todo(db(), o).length; });
    const q = UI.q.trim();
    if (q) rows = rows.filter(function (o) { return (o.id + o.title + S.partyName(o.vendorId)).indexOf(q) >= 0; });
    return rows;
  }
  function table(rows) {
    if (!rows.length) return '<div class="empty">这个身份下没有符合条件的供货单。</div>';
    return '<div class="table-wrap"><table class="tbl"><thead><tr><th>供货单</th><th>供货方</th><th>去向</th><th>状态</th><th></th></tr></thead><tbody>'
      + rows.map(function (o) {
        const open = S.openAftersale(db(), o.id);
        const n = todo(db(), o).length;
        return '<tr class="click" data-go="sp_order/' + o.id + '"><td><b>' + esc(o.id) + '</b><div class="small muted">' + esc(o.title) + '</div></td><td>' + tag(S.vendorTypeLabel(o.vendorType), o.kind === 'merchant' ? 'terra' : 'umber') + '<div class="small">' + esc(S.partyName(o.vendorId)) + '</div></td><td>' + esc(S.partyName(o.destId)) + '</td><td>' + tag(S.statusLabel(o), S.tone(o.status)) + (open ? ' ' + tag('售后处理中', 'terra') : '') + (o.full ? '' : ' ' + tag('未满额', '')) + (o.pathPending ? '<div>' + pend('路径') + '</div>' : '') + '</td><td class="small">' + (n ? tag(n + ' 项可操作', 'sage') : '查看') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function filters() {
    return '<div class="toolbar"><div class="search"><input data-sp-q placeholder="搜索单号、品名" value="' + esc(UI.q) + '"></div>'
      + [['all', '全部'], ['origin', '产地牧区'], ['merchant', '合作商家']].map(function (c) {
        return '<button class="chip' + (UI.kind === c[0] ? ' on' : '') + '" data-sp-kind="' + c[0] + '">' + c[1] + '</button>';
      }).join('')
      + '<button class="chip' + (UI.mine ? ' on' : '') + '" data-sp-mine>待我处理</button></div>';
  }
  function intro() {
    const r = a();
    return '<p class="small muted" style="margin-top:0">' + esc(r.name) + ' · 厂商包括产地牧区和合作商家。产地在本后台用牧区管理员操作。</p>';
  }

  VIEWS.sp_home = function () {
    const d = db();
    const rows = vis(d);
    const kpi = function (l, n, s) { return '<div class="kpi"><div class="k-top"><span>' + l + '</span></div><div class="k-val">' + n + '</div><div class="k-sub">' + s + '</div></div>'; };
    return intro() + '<div class="banner">供货单和 App v12、合作商家端是同一套单号。没有零售商城。</div><div class="grid g4">'
      + kpi('待我处理', rows.filter(function (o) { return todo(d, o).length; }).length, '不含仅能代申请售后的单')
      + kpi('产地牧区', rows.filter(function (o) { return o.kind === 'origin'; }).length, '整箱认领')
      + kpi('合作商家', rows.filter(function (o) { return o.kind === 'merchant'; }).length, '集采或分发节点')
      + kpi('清关异常', rows.filter(function (o) { return o.status === 'customs_hold' || o.status === 'partial'; }).length, '需要跟进')
      + '</div><div class="card mt16"><div class="card-h"><h2><span class="orn"></span>供货单</h2><button class="btn sm" data-go="sp_orders">全部</button></div>' + table(rows.slice(0, 8)) + '</div>'
      + '<p class="quote" style="text-align:center;color:#7A5A22;font-family:var(--serif)">' + esc(S.VERSE) + '<br><span class="small">' + esc(S.VERSE_REF) + '</span></p>';
  };
  function listed(view, banner) {
    return intro() + (banner || '') + filters() + '<div class="card">' + table(listFor(view)) + '</div>';
  }
  VIEWS.sp_orders = function () { return listed('sp_orders'); };
  VIEWS.sp_review = function () { return listed('sp_review', '<div class="banner">平台先审核。供货方婉拒后可以转单。转给谁、要不要对方事先同意：待定。</div>'); };
  VIEWS.sp_customs = function () { return listed('sp_customs', '<div class="banner terra">产地整箱在这里登记清关。异常单证由谁补，待定。商家跨境货要不要清关，也待定。</div>'); };
  VIEWS.sp_receive = function () { return listed('sp_receive', '<div class="banner">认领牧区的牧区执事签收。破损单独登记，完好的货仍可主日领取。</div>'); };
  VIEWS.sp_after = function () { return listed('sp_after', '<div class="banner">退换、补发、部分到货。谁来终裁、补发运费谁出：待定。</div>'); };
  VIEWS.sp_settle = function () {
    const rows = (function () {
      const d = db();
      if (a().role === 'platform') return d.settlements;
      if (a().role === 'origin') return d.settlements.filter(function (s) { return s.vendorId === a().partyId; });
      const ids = vis(d).map(function (o) { return o.settlementId; });
      return d.settlements.filter(function (s) { return ids.indexOf(s.id) >= 0; });
    })();
    return intro() + '<div class="banner terra">满额后才向产地合作社结汇货款。是否预付款、产地确认时限、结汇是否需要长执联署：待定。商家集采周期和单价待定。实际法币结算与合规方案待定。</div>'
      + rows.map(function (st) {
        const acts = S.settlementActions(st, a());
        const amount = st.kind === 'origin' || st.amountAgp ? S.agp(st.amountAgp) : (S.num(st.grc) + ' GRC');
        const label = st.status === 'locked' ? '不可结汇' : st.status === 'demo_settled' ? '已做演示结汇' : st.status === 'reconciling' ? '对账中' : '可演示结汇';
        return '<div class="card" style="margin-bottom:12px"><div class="card-h"><h2>' + esc(st.title) + '</h2>' + tag(label, st.status === 'locked' ? 'terra' : st.status === 'demo_settled' ? 'sage' : '') + '</div><div class="card-b"><p>' + tag(st.kind === 'origin' ? '产地牧区' : '合作商家', st.kind === 'merchant' ? 'terra' : '') + ' ' + esc(S.partyName(st.vendorId)) + ' · <b>' + amount + '</b></p>'
          + (st.lockReason ? '<p>' + esc(st.lockReason) + '</p>' : '')
          + (st.warning ? '<p>' + pend() + ' ' + esc(st.warning) + '</p>' : '')
          + '<p class="small muted">' + esc(st.note || '') + '</p>'
          + '<p class="small">关联 ' + (st.orders || []).map(function (id) { return '<a href="#/sp_order/' + id + '">' + id + '</a>'; }).join(' · ') + '</p>'
          + (st.cosignNote ? '<p class="small">' + esc(st.cosignNote.text) + '</p>' : '')
          + '<div class="btn-row">' + acts.map(function (act) { return '<button class="btn sm primary" data-sp-act="' + act.id + '" data-st="' + st.id + '">' + esc(act.label) + (act.pending ? '（待定）' : '') + '</button>'; }).join('') + '</div></div></div>';
      }).join('');
  };
  VIEWS.sp_open = function () {
    return intro() + '<div class="banner">下面每一条都还没有拍板。带「待定」的按钮只是把演示走通。</div>'
      + S.OPEN.map(function (q, i) { return '<div class="card" style="margin-bottom:8px"><div class="card-b"><b>' + (i + 1) + '. ' + esc(q.title) + '</b> ' + pend() + '<div class="small">' + esc(q.detail) + '</div></div></div>'; }).join('')
      + '<div class="card"><div class="card-b small"><b>已经确定</b><ul><li>厂商包括产地牧区和合作商家。</li><li>没有零售商城。</li><li>国际箱运费由认领牧区承担。</li><li>满额后才向产地合作社结汇。</li><li>恩典金 100%，圣爱果为奉献金额的十分之一。</li><li>同工机构页已并入本后台，/partner/ 只作对照。</li></ul></div></div>';
  };
  VIEWS.sp_order = function (rt) {
    const o = S.orderById(db(), rt.id);
    if (!o || !S.canSee(o, a())) return '<div class="empty">这张供货单不在当前身份的范围内。<button class="btn sm" data-go="sp_orders">返回</button></div>';
    const prog = o.kind === 'origin' ? S.originProgress(o) : S.merchantProgress(o);
    const steps = prog.steps.map(function (st, i) {
      const cls = prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '';
      return '<span class="sp-step ' + cls + '">' + st.label + '</span>';
    }).join(' <span style="color:#C2A04E">›</span> ');
    const acts = S.actionsFor(db(), o, a());
    const cases = S.casesOf(db(), o.id);
    const lines = (o.lines || []).map(function (l) {
      return '<tr><td>' + esc(l.who) + '</td><td>' + l.qty + ' ' + esc(o.unit) + '</td><td><code>' + esc(l.code) + '</code></td><td>' + tag(S.lineLabel(l.lineStatus), l.lineStatus === 'picked' || l.lineStatus === 'verified' ? 'sage' : l.lineStatus === 'damaged' ? 'terra' : '') + '</td><td class="small">' + (l.agp ? S.agp(l.agp) + ' → ' + S.num(l.grc) + ' GRC + ' + S.num(l.fruit) + ' 圣爱果' : S.num(l.grc) + ' GRC') + '</td></tr>';
    }).join('');
    return '<button class="btn sm ghost" data-go="sp_orders">← 供货单</button><div class="grid cols-2-1" style="margin-top:12px"><div>'
      + '<div class="card"><div class="card-b"><div class="small muted">' + esc(o.id) + '</div><h2>' + esc(o.title) + '</h2><div style="margin:8px 0">' + tag(S.vendorTypeLabel(o.vendorType), o.kind === 'merchant' ? 'terra' : '') + ' ' + tag(S.statusLabel(o), S.tone(o.status)) + (o.full ? ' ' + tag('已满额', 'sage') : ' ' + tag('未满额', '')) + '</div><p class="small">' + moneyOf(o) + '</p>'
      + (o.kind === 'origin' ? '<p class="small muted">国际箱运费由认领牧区承担。满额后才结汇货款 ' + S.agp(o.price.pay) + ' / ' + esc(o.unit) + '。</p>' : '<p class="small">' + pend('商家路径') + ' 平台用金库 AGP 集采结算，教会见证与分发。</p>')
      + '<div class="sp-steps">' + steps + '</div>' + (prog.hint ? '<p class="small">' + esc(prog.hint) + '</p>' : '') + '</div></div>'
      + '<div class="card mt16"><div class="card-h"><h2>具名会友</h2></div>' + (lines ? '<table class="tbl"><thead><tr><th>会友</th><th>数量</th><th>码</th><th>状态</th><th>恩典</th></tr></thead><tbody>' + lines + '</tbody></table>' : '<div class="empty">还没有写到具体会友。</div>')
      + (o.unnamedQty ? '<p class="xs muted" style="padding:0 12px 12px">另有 ' + o.unnamedQty + ' ' + esc(o.unit) + ' 记在本堂汇总。</p>' : '') + '</div>'
      + '<div class="card mt16"><div class="card-h"><h2>箱子与物流</h2></div><div class="card-b small">' + ((o.boxes && o.boxes.length) ? o.boxes.map(function (b) { return '<div>' + esc(b.id) + ' · ' + b.kg + ' kg · ' + esc(b.status) + '</div>'; }).join('') : '还没有分箱。')
      + '<div>' + (o.tracking ? esc(o.courier) + ' ' + esc(o.tracking) + ' · 接口演示，尚未对接' : '还没有运单') + '</div>'
      + (o.customs && o.customs.exception ? '<div>' + tag('清关异常', 'terra') + ' ' + esc(o.customs.exception) + '</div>' : '')
      + (o.partial ? '<div>' + tag('部分到货', 'terra') + ' ' + o.partial.arrived + '/' + o.partial.total + ' ' + esc(o.partial.note) + '</div>' : '')
      + (o.damage ? '<div>' + tag('破损', 'terra') + ' ' + o.damage.qty + ' · ' + esc(o.damage.note) + '</div>' : '')
      + '</div></div></div><div><div class="card"><div class="card-h"><h2>这一步谁来操作</h2></div><div class="card-b"><div class="btn-row">'
      + (acts.length ? acts.map(function (act) { return '<button class="btn sm ' + (act.pending ? '' : 'primary') + '" data-sp-act="' + act.id + '" data-order="' + o.id + '">' + esc(act.label) + (act.pending ? '（待定）' : '') + '</button>'; }).join('') : '<span class="muted">当前身份没有可做的操作。商家自己的接单和核销在合作商家端。</span>')
      + '</div><p class="xs muted">供货方 ' + esc(S.partyName(o.vendorId)) + ' · 去向 ' + esc(S.partyName(o.destId)) + (o.witnessId ? ' · 见证 ' + esc(S.partyName(o.witnessId)) : '') + '</p>'
      + (o.pendingNotes || []).map(function (n) { return '<p class="small">' + pend() + ' ' + esc(n) + '</p>'; }).join('')
      + '<p class="small"><a href="../app/v12.html#/supply/order/' + o.id + '">App v12</a>' + (o.kind === 'merchant' ? ' · <a href="../merchant/#/order/' + o.id + '">商家端</a>' : '') + '</p></div></div>'
      + '<div class="card mt16"><div class="card-h"><h2>售后</h2></div><div class="card-b small">' + (cases.length ? cases.map(function (c) { return '<div style="margin-bottom:8px"><b>' + esc(c.id) + '</b> ' + tag(S.AS_TYPE[c.type] || c.type, 'terra') + ' ' + tag(S.AS_STATUS[c.status] || c.status, c.status === 'done' ? 'sage' : '') + '<div>' + esc(c.title) + '</div>' + (c.resolution ? '<div class="muted">' + esc(c.resolution) + '</div>' : '') + '</div>'; }).join('') : '还没有售后。') + '</div></div>'
      + '<div class="card mt16"><div class="card-h"><h2>进度</h2></div><div class="card-b">' + (o.logs || []).map(function (l) { return '<div style="margin-bottom:8px"><div class="xs muted">' + esc(l.at) + ' · ' + esc(l.actor) + '</div><div>' + esc(l.text) + '</div></div>'; }).join('') + '</div></div></div></div>';
  };

  ['nd_props', 'nd_boxes', 'nd_returns', 'nd_settle', 'dash'].forEach(function (id) {
    const f = VIEWS[id];
    if (!f) return;
    VIEWS[id] = function () {
      const h = f.apply(this, arguments);
      return '<div class="banner">厂商供货（产地牧区 + 合作商家）在左侧「厂商供货」。单号与 App v12、合作商家端一致。<a href="#/sp_home">打开供货总览</a></div>' + h;
    };
  });

  const routeV6 = route;
  route = function () {
    routeV6();
    document.title = document.title.replace('牧区后台 ·', '牧区后台 v7 ·');
  };
  window.removeEventListener('hashchange', routeV6);
  window.addEventListener('hashchange', route);
  const sb = sidebarHtml;
  sidebarHtml = function (cur) {
    return sb(cur).replace('牧区后台 v6 · 含同工与长执', '牧区后台 v7 · 厂商供货');
  };

  function needForm(action) {
    if (action === 'return' || action === 'decline' || action === 'hold' || action === 'resolve_as') return 'note';
    if (action === 'ship') return 'tracking';
    if (action === 'transfer') return 'vendor';
    if (action === 'to_partial') return 'partial';
    if (action === 'damage') return 'damage';
    if (action === 'redeem' || action === 'verify') return 'code';
    if (action === 'apply_as') return 'aftersale';
    return null;
  }
  function run(action, payload) {
    const d = db();
    const res = S.apply(d, a(), action, payload);
    if (!res.ok) { toast(res.error); return; }
    S.save(d);
    toast('已更新 ' + (payload.orderId || payload.settlementId || ''));
    route();
  }
  function openForm(action, orderId, stId) {
    const o = orderId ? S.orderById(db(), orderId) : null;
    const kind = needForm(action);
    let fields = '';
    if (kind === 'note') fields = '<label class="field"><span>说明</span><textarea class="input" name="note"></textarea></label>';
    if (kind === 'tracking') fields = '<label class="field"><span>物流（演示，尚未对接）</span><select class="input" name="courier"><option>DHL</option><option>UPS</option><option>FedEx</option><option>国内演示物流</option></select></label><label class="field"><span>运单号</span><input class="input" name="tracking" placeholder="留空则生成演示单号"></label>';
    if (kind === 'vendor') fields = '<p class="small">' + pend('转单规则') + '</p><label class="field"><span>转到</span><select class="input" name="vendorId">' + S.vendorChoices(o).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></label>';
    if (kind === 'partial') fields = '<label class="field"><span>已到箱数</span><input class="input" name="arrived" type="number" min="1" value="1"></label><label class="field"><span>说明</span><textarea class="input" name="note">未到部分仍在清关异常中。</textarea></label>';
    if (kind === 'damage') {
      const opts = (o.lines || []).map(function (l) { return '<option value="' + l.id + '">' + esc(l.who) + ' · ' + esc(l.code) + '</option>'; }).join('');
      fields = '<label class="field"><span>破损数量</span><input class="input" name="qty" type="number" min="1" value="1"></label><label class="field"><span>记在哪一位会友</span><select class="input" name="lineId"><option value="">不指定</option>' + opts + '</select></label><label class="field"><span>情况</span><textarea class="input" name="note">签收破损。补发运费与责任归属待定。</textarea></label>';
    }
    if (kind === 'code') fields = '<label class="field"><span>领取码 / 兑换码</span><input class="input" name="code" placeholder="NODE-SYD-0307"></label>';
    if (kind === 'aftersale') fields = '<label class="field"><span>类型</span><select class="input" name="type"><option value="exchange">退换</option><option value="resend">补发</option><option value="partial">部分到货</option></select></label><label class="field"><span>数量</span><input class="input" name="qty" type="number" min="1" value="1"></label><label class="field"><span>说明</span><textarea class="input" name="note"></textarea></label>';
    const box = document.createElement('div');
    box.className = 'scrim';
    box.innerHTML = '<form class="modal"><div class="modal-h"><h3>填写这一步</h3></div><div class="modal-b">' + fields + '<p class="xs muted">标了待定的规则不会因为这次操作变成已定。</p></div><div class="modal-f"><button type="button" class="btn" data-sp-close>取消</button><button class="btn primary" type="submit">确认</button></div></form>';
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-sp-close]')) box.remove(); });
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      data.orderId = orderId;
      data.settlementId = stId;
      box.remove();
      run(action, data);
    });
    document.body.appendChild(box);
  }

  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-sp-act],[data-sp-kind],[data-sp-mine]');
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    if (t.hasAttribute('data-sp-kind')) { UI.kind = t.getAttribute('data-sp-kind'); route(); return; }
    if (t.hasAttribute('data-sp-mine')) { UI.mine = !UI.mine; route(); return; }
    const action = t.getAttribute('data-sp-act');
    const orderId = t.getAttribute('data-order');
    const stId = t.getAttribute('data-st');
    if (needForm(action)) openForm(action, orderId, stId);
    else run(action, { orderId: orderId, settlementId: stId });
  }, true);
  document.addEventListener('input', function (e) {
    if (!e.target.matches('[data-sp-q]')) return;
    UI.q = e.target.value;
    route();
    const n = document.querySelector('[data-sp-q]');
    if (n) { n.focus(); n.setSelectionRange(UI.q.length, UI.q.length); }
  });
  try { route(); } catch (err) { console.error(err); }
})();
