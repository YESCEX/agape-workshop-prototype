/* 角色端外壳。供货单走 shared/supply-v12.js，和 App v12、牧区后台 v7、商家端同一套状态。 */
(function () {
  const C = window.ENDS_CATALOG;
  const S = window.SAG_SUPPLY;
  const ID = window.END_ID;
  const ENDS = {
    pastor: { title: '牧区后台 · 主任牧师', person: '示例牧者 林恩慈', scope: '悉尼恩典堂', perm: 'pastor', actor: { role: 'pastor', partyId: 's-syd', name: '示例牧者 林恩慈' }, pending: '主任牧师是否从牧区后台拆成独立系统，待定。' },
    leader: { title: '牧区后台 · 组长/助理牧师', person: '示例 · 林弟兄', scope: '悉尼恩典堂 · 晨更小组', perm: 'leader', actor: { role: 'pastor', partyId: 's-syd', name: '示例 · 林弟兄' }, supplyMode: 'read', pending: '组长/助理牧师是否单独成端，待定。原「牧师」已并入这个角色。' },
    deacon: { title: '牧区执事工作端', person: '示例 · 许姊妹', scope: '认领牧区 · 签收与分发', perm: 'deacon', actor: { role: 'deacon', partyId: 's-syd', name: '示例 · 许姊妹' }, deacons: true, pending: '执事工作端是否独立上线，待定。手机核销台仍在 App v12 的 #/desk。' },
    platform: { title: '平台运营后台', person: '平台运营与客服（示例）', scope: '全部牧区', perm: 'platform', actor: { role: 'platform', partyId: null, name: '平台运营与客服（示例）' }, pending: '平台管理员与平台运营与客服已合并。是否再拆成两个系统，待定。' },
    origin: { title: '产地牧区 · 牧区管理员', person: '示例牧者 阮文恩', scope: '邦美蜀西原教会', perm: 'origin', actor: { role: 'origin', partyId: 'o-bmt', name: '示例牧者 阮文恩' }, origins: true, pending: '产地牧区是否独立成端，待定。现在仍是牧区后台里的牧区管理员身份。' },
    elder: { title: '长执财务监督', person: '示例 · 张长老 · 悉尼恩典堂长执会', scope: '悉尼恩典堂 · 只读财务', perm: 'elder', actor: { role: 'pastor', partyId: 's-syd', name: '示例 · 张长老' }, supplyMode: 'elder', pending: '长执监督是否独立成端，待定。供货结汇要不要长执联署，也待定。' },
    missionary: { title: '宣教士工作端', person: '示例 · 宣教士 苏约书亚', scope: '注册宣教士 · 可跨区', perm: 'missionary', actor: null, pending: '「非正式」只是标签，不是另一个端。非正式是否单独成端，待定。' },
    merchant: { title: '合作商家端', person: '示例商家 · 吴老板', scope: '绿篮亚洲杂货', perm: 'merchant', actor: { role: 'merchant', partyId: 'm-bne', name: '示例商家 · 吴老板' }, shops: true, pending: '商家端是否独立上线，待定。谁发起采购、货送到哪里，待定。' }
  };
  const end = ENDS[ID];
  if (!end) return;
  let originId = 'o-bmt';
  let shopId = 'm-bne';
  let deaconId = 's-syd';
  try {
    originId = sessionStorage.getItem('sag_end_origin') || 'o-bmt';
    shopId = sessionStorage.getItem('sag_end_shop') || 'm-bne';
    deaconId = sessionStorage.getItem('sag_end_deacon') || 's-syd';
  } catch (e) {}

  function actor() {
    if (ID === 'origin') {
      const dalat = originId === 'o-dalat';
      return { role: 'origin', partyId: originId, name: dalat ? '示例 · H\'Liên 姊妹' : '示例牧者 阮文恩' };
    }
    if (ID === 'merchant') {
      const hcm = shopId === 'm-hcm';
      return { role: 'merchant', partyId: shopId, name: hcm ? '示例商家 · Lan 姊妹' : '示例商家 · 吴老板' };
    }
    if (ID === 'deacon') {
      const names = { 's-syd': '示例 · 许姊妹', 's-sgp': '示例 · 黄姊妹', 's-tor': '示例 · 何姊妹' };
      return { role: 'deacon', partyId: deaconId, name: names[deaconId] || names['s-syd'] };
    }
    return end.actor;
  }
  function perm(mod) { return (C.P[end.perm] || {})[mod] || 'none'; }
  function toast(t) {
    const n = document.getElementById('toast');
    n.textContent = t; n.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { n.classList.remove('show'); }, 2200);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tag(text, tone) { return '<span class="tag ' + (tone || '') + '">' + esc(text) + '</span>'; }
  function parse() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { mod: p[0] || 'dash', id: decodeURIComponent(p[1] || '') };
  }
  function go(mod, id) { location.hash = '#/' + mod + (id ? '/' + id : ''); }

  function supplyOrders() {
    if (!S || !actor()) return [];
    const rows = S.visibleOrders(S.load(), actor());
    if (end.supplyMode === 'read' || end.supplyMode === 'elder') return rows;
    return rows;
  }
  function actions(o) {
    if (!S || !actor() || perm('supply') === 'none') return [];
    let list = S.actionsFor(S.load(), o, actor());
    if (end.supplyMode === 'read') return [];
    if (end.supplyMode === 'elder') return list.filter(function (a) { return a.id === 'cosign_note'; });
    if (perm('supply') !== 'edit' && ID !== 'merchant') return [];
    return list;
  }

  function moduleList() {
    return C.MODULES.filter(function (m) { return perm(m.id) !== 'none'; });
  }

  function dash() {
    const orders = supplyOrders();
    const cards = [
      ['可见模块', moduleList().length, '按这个身份的权限'],
      ['供货单', orders.length, ID === 'missionary' ? '宣教士不操作供货' : '与其他端同一套单'],
      ['待处理', orders.filter(function (o) { return actions(o).length; }).length, '当前身份能操作的']
    ];
    return '<div class="grid g4">' + cards.map(function (c) { return '<div class="kpi"><span>' + c[0] + '</span><b>' + c[1] + '</b><div class="small">' + c[2] + '</div></div>'; }).join('') + '</div>'
      + '<div class="card"><h2>这个端包含的模块</h2><div class="pad">' + moduleList().map(function (m) { return '<button class="btn" data-go="' + m.id + '">' + esc(m.label) + (perm(m.id) === 'view' ? ' · 查看' : '') + '</button> '; }).join('') + '</div></div>'
      + (orders.length ? '<div class="card"><h2>供货单</h2>' + orderTable(orders.slice(0, 6)) + '</div>' : '');
  }

  function generic(mod, rt) {
    const meta = C.MODULES.find(function (m) { return m.id === mod; });
    const rows = C.rowsOf(mod, ID);
    if (rt.id && rows) {
      const row = rows.find(function (r) { return r.id === rt.id; });
      if (!row) return '<p>没有这条记录。</p>';
      return '<button class="btn" data-go="' + mod + '">← 返回</button><div class="card" style="margin-top:12px"><h2>' + esc(row.name) + '</h2><div class="pad"><p>' + tag(row.status || '示例') + '</p><p>' + esc(row.note || row.meet || row.when || row.area || row.lead || '') + '</p>'
        + (row.group ? '<p>小组 ' + esc(row.group) + '</p>' : '')
        + (perm(mod) === 'edit' ? '<div class="row"><button class="btn primary" data-local="' + mod + ':' + row.id + '">登记处理（演示）</button></div><p class="small muted">这一步只改本页演示状态，不代表新的业务规则。</p>' : '<p class="small muted">当前身份只能查看。</p>')
        + '</div></div>';
    }
    if (rows) {
      return '<div class="card"><h2>' + esc(meta.label) + '</h2><table><thead><tr><th>名称</th><th>状态</th><th></th></tr></thead><tbody>'
        + rows.map(function (r) { return '<tr class="click" data-go="' + mod + '/' + r.id + '"><td><b>' + esc(r.name) + '</b><div class="small muted">' + esc(r.group || r.lead || r.who || r.area || r.when || '') + '</div></td><td>' + tag(r.status || '示例') + '</td><td>查看</td></tr>'; }).join('')
        + '</tbody></table></div>';
    }
    const blurbs = {
      parish: ID === 'origin' ? '产地牧区资料：邦美蜀或郎边。同工机构/产地节点：演示，尚未签约。' : '本牧区的崇拜时间、地址和牧师。主任牧师可改，其他身份多数只能看。',
      courses: '课程与辅导预约。确认时间由牧者操作。',
      media: '图片和视频资料。示例图均为生成图，不用真人照片冒充。',
      cal: '教会节期。可按节期预填认领提案。节期本身不是新的供货规则。',
      notice: '公告与消息。组长可发本组，主任牧师可发本堂。',
      visit: '跨区探访要先向对方牧师报备，获授权后临时关怀，事后交还牧养权。',
      transfer: '转会按步骤推进。交接单只有两位牧师能看见。',
      msn: '注册宣教士可跨区。非正式只是标签，限在指定区域引流。',
      kpi: '宣教统计只做内部计数，不与恩典或金钱挂钩。',
      dispute: '牧区争议由平台受理。仲裁细则里和供货售后重叠的部分，待定。',
      rules: '一人一会籍。不能主动把别的牧区的会友拉过来。',
      team: '同工申请：牧区管理员由主任牧师申请；执事由组长申请，主任牧师审批，平台备案仍有一项待 Eddie 确认。',
      props: '认领提案。产地按产地价供货，认领牧区按含运费的销货价销售。没有零售商城。',
      claims: '海外牧区认领与信徒拼单。未满额不整箱、不结汇。',
      boxes: '满额后的整箱。国际运费由认领牧区承担。',
      dist: '主日在本堂交谊厅扫码分发。',
      corner: '恩典角三类：产地合作、牧区日常、商家供货。恩典金不可提现、不可转让。',
      returns: '本地退换，或寄往宣教地。补发运费谁出，待定。',
      ledger: '圣约主金库。先扣除产地货款和国际物流，再列五项科目。演示，未上链。',
      alloc: '五项公示科目 35 / 25 / 20 / 15 / 5。后台可调，合计必须 100%。',
      money: '奉献进入收银台。实际法币结算与合规方案待定。',
      report: '透明报告给会友看流向。金额均为演示。',
      audit: '牧师认证由平台审核。',
      cs: '客服先接待，再转到牧区或供货方。',
      settings: '这个身份能看的权限都列在仪表盘。是否拆成独立系统，待定。',
      shop: '店铺资料。演示，尚未签约。',
      goods: '恩典角里由本店供货的物品。合同单价待定。',
      verify: '到店核销兑换码。教会如何见证，待定。',
      bill: '平台用金库 AGP 与商家集采结算。周期和单价待定。',
      openq: '未拍板的规则都在这里，不能当成已定。'
    };
    return '<div class="card"><h2>' + esc(meta.label) + '</h2><div class="pad"><p>' + esc(blurbs[mod] || '这个模块按当前身份展示。') + '</p><p>' + tag(perm(mod) === 'edit' ? '可操作' : '只读') + '</p>'
      + (perm(mod) === 'edit' ? '<button class="btn primary" data-local="' + mod + ':page">做一次演示操作</button>' : '')
      + (mod === 'props' || mod === 'boxes' || mod === 'dist' || mod === 'corner' || mod === 'returns' ? '<p><button class="btn" data-go="supply">打开同一批供货单</button></p>' : '')
      + '</div></div>';
  }

  function orderTable(rows) {
    if (!rows.length) return '<div class="pad muted">这个范围里没有供货单。</div>';
    return '<table><thead><tr><th>供货单</th><th>供货方</th><th>状态</th><th></th></tr></thead><tbody>' + rows.map(function (o) {
      return '<tr class="click" data-go="supply/' + o.id + '"><td><b>' + esc(o.id) + '</b><div class="small">' + esc(o.title) + '</div></td><td>' + esc(S.vendorTypeLabel(o.vendorType)) + '<div class="small">' + esc(S.partyName(o.vendorId)) + '</div></td><td>' + tag(S.statusLabel(o), S.tone(o.status) === 'sage' ? 'sage' : S.tone(o.status) === 'terra' ? 'terra' : '') + (o.pathPending ? ' <span class="pend">路径待定</span>' : '') + '</td><td>' + (actions(o).length ? '可操作' : '查看') + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function steps(o) {
    const prog = o.kind === 'origin' ? S.originProgress(o) : S.merchantProgress(o);
    return '<div class="steps">' + prog.steps.map(function (st, i) {
      const cls = prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '';
      return '<span class="step ' + cls + '">' + st.label + '</span>';
    }).join('') + '</div>' + (prog.hint ? '<p>' + esc(prog.hint) + '</p>' : '');
  }
  function supplyPage(rt) {
    if (!S) return '<p>供货数据没有加载。</p>';
    if (rt.id && rt.id !== 'grace') {
      const o = S.orderById(S.load(), rt.id);
      if (!o || !S.canSee(o, actor())) return '<p>这张单不在本端范围内。</p>';
      const acts = actions(o);
      const lines = (o.lines || []).map(function (l) { return '<div>' + esc(l.who) + ' · ' + esc(l.code) + ' · ' + esc(S.lineLabel(l.lineStatus)) + '</div>'; }).join('');
      return '<button class="btn" data-go="supply">← 供货单</button><div class="grid g2" style="margin-top:12px"><div class="card"><h2>' + esc(o.title) + '</h2><div class="pad"><p>' + tag(S.statusLabel(o)) + ' ' + esc(o.id) + '</p>' + steps(o) + '<p class="small">去向 ' + esc(S.partyName(o.destId)) + '</p>' + (o.tracking ? '<p class="small">运单 ' + esc(o.courier) + ' ' + esc(o.tracking) + ' · 接口演示，尚未对接</p>' : '') + '<div class="small">' + (lines || '还没有写到具体会友。') + '</div>' + (o.pendingNotes || []).map(function (n) { return '<p><span class="pend">待定</span> ' + esc(n) + '</p>'; }).join('') + '<p class="small"><a href="../app/v12.html#/supply/order/' + o.id + '">信徒 App v12</a> · <a href="../admin/v7.html#/sp_order/' + o.id + '">牧区后台 v7</a> · <a href="../merchant/#/order/' + o.id + '">原商家端</a></p></div></div><div class="card"><h2>操作</h2><div class="pad"><div class="row">' + (acts.length ? acts.map(function (a) { return '<button class="btn primary" data-act="' + a.id + '" data-order="' + o.id + '">' + esc(a.label) + (a.pending ? '（待定）' : '') + '</button>'; }).join('') : '<span class="muted">这一步不由本端操作，或当前只能查看。</span>') + '</div></div></div></div>';
    }
    let rows = supplyOrders();
    if (ID === 'merchant' && rt.mod === 'verify') rows = rows.filter(function (o) { return o.path === 'node' || o.status === 'ready_verify'; });
    if (rt.mod === 'bill') return bills();
    return '<div class="card"><h2>' + (rt.mod === 'verify' ? '分发节点核销' : '供货单') + '</h2>' + orderTable(rows) + '</div>';
  }
  function bills() {
    const a = actor();
    const rows = S.load().settlements.filter(function (st) {
      if (a.role === 'platform') return true;
      if (a.role === 'origin' || a.role === 'merchant') return st.vendorId === a.partyId;
      return (st.orders || []).some(function (id) { const o = S.orderById(S.load(), id); return o && S.canSee(o, a); });
    });
    return '<div class="banner terra">满额后才向产地结汇。是否预付款、确认时限、供货结汇是否要长执联署：待定。商家结算周期和单价待定。</div>' + rows.map(function (st) {
      const acts = S.settlementActions(st, a).filter(function (x) {
        if (end.supplyMode === 'elder') return x.id === 'cosign_note';
        if (end.supplyMode === 'read') return false;
        return true;
      });
      const amount = st.amountAgp ? S.agp(st.amountAgp) : (S.num(st.grc) + ' GRC');
      return '<div class="card"><h2>' + esc(st.title) + '</h2><div class="pad"><p><b>' + amount + '</b> ' + tag(st.status === 'locked' ? '不可结汇' : st.status === 'demo_settled' ? '已演示结汇' : '处理中', st.status === 'locked' ? 'terra' : 'sage') + '</p><p class="small">' + esc(st.lockReason || st.warning || st.note || '') + '</p><div class="row">' + acts.map(function (x) { return '<button class="btn primary" data-act="' + x.id + '" data-st="' + st.id + '">' + esc(x.label) + (x.pending ? '（待定）' : '') + '</button>'; }).join('') + '</div></div></div>';
    }).join('');
  }
  function goods() {
    const id = shopId;
    const items = id === 'm-bne'
      ? [['橄榄木小十字架', '200 GRC', '可核销'], ['蜂蜡香薰蜡烛', '180 GRC', '集采在途']]
      : [['灵修笔记本', '150 GRC', '待平台审核'], ['亚洲公平贸易茶', '90 GRC', '已分发']];
    return '<div class="card"><h2>本店供货</h2><table><tbody>' + items.map(function (it) { return '<tr><td><b>' + it[0] + '</b><div class="small">约 ' + it[1] + ' · 合同价 <span class="pend">待定</span></div></td><td>' + tag(it[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function openq() {
    return S.OPEN.map(function (q) { return '<div class="card"><div class="pad"><b>' + esc(q.id) + ' ' + esc(q.title) + '</b> <span class="pend">待定</span><div class="small">' + esc(q.detail) + '</div></div></div>'; }).join('');
  }

  function body(rt) {
    if (rt.mod === 'dash') return dash();
    if (rt.mod === 'supply' || rt.mod === 'verify') return supplyPage(rt);
    if (rt.mod === 'bill' || rt.mod === 'gsettle') return bills();
    if (rt.mod === 'goods') return goods();
    if (rt.mod === 'openq') return openq();
    if (rt.mod === 'shop') return '<div class="card"><h2>' + esc(S.partyName(actor().partyId)) + '</h2><div class="pad"><p>' + esc(end.scope) + '</p><p><span class="pend">尚未签约</span> 同工机构/产地节点：演示，尚未签约。</p><p class="small">店铺独立上线与结算周期，待定。</p></div></div>';
    return generic(rt.mod, rt);
  }

  function shell(rt) {
    const groups = [];
    moduleList().filter(function (m) { return m.id !== 'dash'; }).forEach(function (m) {
      let g = groups.find(function (x) { return x.name === m.group; });
      if (!g) { g = { name: m.group, items: [] }; groups.push(g); }
      g.items.push(m);
    });
    const title = (C.MODULES.find(function (m) { return m.id === rt.mod; }) || { label: '总览' }).label;
    const who = ID === 'origin' ? (originId === 'o-dalat' ? '示例 · H\'Liên 姊妹 · 郎边' : '示例牧者 阮文恩 · 邦美蜀') : ID === 'merchant' ? (shopId === 'm-hcm' ? '示例商家 · Lan 姊妹 · 西贡手作坊' : '示例商家 · 吴老板 · 绿篮亚洲杂货') : ID === 'deacon' ? (actor().name + ' · ' + ({ 's-syd': '悉尼', 's-sgp': '新加坡', 's-tor': '多伦多' }[deaconId] || '')) : end.person;
    return '<div class="layout"><aside class="side"><b class="brand">圣爱工坊</b><div class="en">VERITAS CARITAS</div><div class="who"><b>' + esc(end.title) + '</b><div>' + esc(who) + '</div></div><nav>'
      + '<button class="navbtn' + (rt.mod === 'dash' ? ' on' : '') + '" data-go="dash">总览</button>'
      + groups.map(function (g) { return '<div class="grp">' + esc(g.name) + '</div>' + g.items.map(function (m) { return '<button class="navbtn' + (rt.mod === m.id ? ' on' : '') + '" data-go="' + m.id + '">' + esc(m.label) + '</button>'; }).join(''); }).join('')
      + '</nav><div class="foot"><div class="pend">待定</div> ' + esc(end.pending) + '<div style="margin-top:8px"><a href="./index.html" style="color:#F6E3AE">全部端</a></div>'
      + '<div>演示，未上链</div><div>恩典金（GRC）仅可兑换实物，不可提现、不可转让</div><div>同工机构/产地节点：演示，尚未签约</div><div>实际法币结算与合规方案待定</div></div></aside><div class="main"><header class="top"><div><div class="small muted">设计审阅 · 不代表已经决定独立上线</div><h1>' + esc(title) + '</h1></div><div class="sp">'
      + (end.origins ? '<select data-origin><option value="o-bmt"' + (originId === 'o-bmt' ? ' selected' : '') + '>邦美蜀</option><option value="o-dalat"' + (originId === 'o-dalat' ? ' selected' : '') + '>郎边</option></select>' : '')
      + (end.shops ? '<select data-shop><option value="m-bne"' + (shopId === 'm-bne' ? ' selected' : '') + '>绿篮亚洲杂货</option><option value="m-hcm"' + (shopId === 'm-hcm' ? ' selected' : '') + '>西贡手作坊</option></select>' : '')
      + (end.deacons ? '<select data-deacon><option value="s-syd"' + (deaconId === 's-syd' ? ' selected' : '') + '>悉尼 · 许姊妹</option><option value="s-sgp"' + (deaconId === 's-sgp' ? ' selected' : '') + '>新加坡 · 黄姊妹</option><option value="s-tor"' + (deaconId === 's-tor' ? ' selected' : '') + '>多伦多 · 何姊妹</option></select>' : '')
      + '</div></header><div class="content"><div class="banner">' + esc(end.pending) + '</div>' + body(rt) + '</div></div></div>';
  }

  function need(action) {
    return { return: 'note', decline: 'note', hold: 'note', resolve_as: 'note', ship: 'tracking', transfer: 'vendor', to_partial: 'partial', damage: 'note', redeem: 'code', verify: 'code', apply_as: 'note' }[action] || null;
  }
  function run(action, payload) {
    const d = S.load();
    const res = S.apply(d, actor(), action, payload || {});
    if (!res.ok) { toast(res.error); return; }
    S.save(d);
    toast('已更新，其他端刷新后能看到');
    render();
  }

  function render() { document.getElementById('app').innerHTML = shell(parse()); }
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-go],[data-act],[data-local]');
    if (!t) return;
    if (t.hasAttribute('data-go')) { const p = t.getAttribute('data-go').split('/'); go(p[0], p[1]); return; }
    if (t.hasAttribute('data-local')) { toast('已登记（演示）'); return; }
    const action = t.getAttribute('data-act');
    const orderId = t.getAttribute('data-order');
    const stId = t.getAttribute('data-st');
    const kind = need(action);
    if (!kind) { run(action, { orderId: orderId, settlementId: stId }); return; }
    const value = kind === 'code' ? window.prompt('领取码或兑换码') : kind === 'tracking' ? (window.prompt('运单号，可留空') || '') : kind === 'vendor' ? window.prompt('转到的供货方 id：o-dalat 或 o-bmt 或 m-bne 或 m-hcm') : window.prompt('说明', '演示');
    if (value == null && kind !== 'tracking') return;
    const payload = { orderId: orderId, settlementId: stId, note: value, code: value, tracking: value, vendorId: value, arrived: 1 };
    if (kind === 'ship') payload.courier = 'DHL';
    run(action, payload);
  });
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-origin]')) { originId = e.target.value; try { sessionStorage.setItem('sag_end_origin', originId); } catch (err) {} render(); }
    if (e.target.matches('[data-shop]')) { shopId = e.target.value; try { sessionStorage.setItem('sag_end_shop', shopId); } catch (err) {} render(); }
    if (e.target.matches('[data-deacon]')) { deaconId = e.target.value; try { sessionStorage.setItem('sag_end_deacon', deaconId); } catch (err) {} render(); }
  });
  window.addEventListener('hashchange', render);
  render();
})();
