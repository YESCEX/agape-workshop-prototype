/* App v12 · 在完整 v11 上接入厂商供货。与牧区后台 v7、合作商家端共用 sag_supply_v12。 */
(function () {
  const S = window.SAG_SUPPLY;
  if (!S || typeof ROUTES === 'undefined') return;
  document.title = '圣爱工坊 Agape Workshop · 手机 App v12 演示';
  const ME = { role: 'believer', partyId: 'me', name: '示例 · 陈恩慈' };
  const css = document.createElement('style');
  css.textContent = `
.sp-note{font-size:12.5px;color:#6B4C2E;background:#FBF6EC;border:1px dashed rgba(194,160,78,.55);border-radius:12px;padding:8px 10px;margin:8px 0}
.sp-pend{display:inline-flex;border:1px dashed #C2A04E;color:#8A6A2A;border-radius:999px;padding:1px 7px;font-size:11px;background:#FFF9EE}
.sp-steps{display:flex;flex-direction:column;margin:8px 0}
.sp-st{display:grid;grid-template-columns:16px 1fr;gap:8px}
.sp-dot{width:12px;height:12px;border-radius:50%;background:#E6D3A8;margin-top:4px}
.sp-st.ok .sp-dot{background:#4F6237}
.sp-st.on .sp-dot{background:#C2A04E;box-shadow:0 0 0 4px rgba(194,160,78,.28)}
.sp-st b{font-size:14px}.sp-st span{display:block;color:#8A7445;font-size:12px}
.sp-hero{border-radius:16px;overflow:hidden;min-height:120px;display:flex;align-items:flex-end;position:relative;color:#FFF8EA;margin-bottom:10px}
.sp-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sp-hero div{position:relative;padding:12px;background:linear-gradient(transparent,rgba(30,18,8,.78));width:100%}
`;
  document.head.appendChild(css);

  function db() { return S.load(); }
  function mineLine(o) { return (o.lines || []).find(function (l) { return l.whoId === 'me'; }); }
  function mine(kind) {
    return db().orders.filter(function (o) { return mineLine(o) && (!kind || o.kind === kind); });
  }
  function chip(text, tone) {
    const c = tone === 'sage' ? 'ok' : tone === 'terra' ? 'w' : '';
    return '<span class="nd-chip ' + c + '">' + S.esc(text) + '</span>';
  }
  function steps(o) {
    const prog = o.kind === 'origin' ? S.originProgress(o) : S.merchantProgress(o);
    return '<div class="sp-steps">' + prog.steps.map(function (st, i) {
      const cls = prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '';
      const sub = prog.cur > i ? '已完成' : prog.cur === i ? '当前' : '未到';
      return '<div class="sp-st ' + cls + '"><i class="sp-dot"></i><div><b>' + st.label + '</b><span>' + sub + '</span></div></div>';
    }).join('') + (prog.hint ? '<div class="sp-note">' + S.esc(prog.hint) + '</div>' : '') + '</div>';
  }
  function li(href, title, sub, tags) {
    return '<a class="li" href="' + href + '"><div class="li-b"><div class="li-t"><b>' + S.esc(title) + '</b></div><div class="li-s">' + sub + '</div><div class="li-s">' + tags + '</div></div><span class="chev">' + ai('chev', 16) + '</span></a>';
  }
  function listPage(kind) {
    const rows = mine(kind);
    const title = kind === 'merchant' ? '恩典角 · 商家供货' : '认领履约';
    const note = kind === 'merchant'
      ? '<div class="sp-note"><span class="sp-pend">待定</span> 谁发起采购、货送到牧区还是商家门店，还没定。这里是陈恩慈已经兑换的演示单，和商家端、牧区后台是同一单号。</div>'
      : '<p class="verse" style="text-align:center;color:#7A5A22;font-family:var(--serif)">' + S.esc(S.VERSE) + '<br><span style="font-size:12px">' + S.esc(S.VERSE_REF) + '</span></p><div class="sp-note">认领仍是唯一的购物奉献。下面六步和牧区后台 v7 的供货单一致。</div>';
    return navbar({ title: title, back: 1 }) + '<div class="pad">' + note + '<div class="list">' + (rows.map(function (o) {
      const ln = mineLine(o);
      const open = S.openAftersale(db(), o.id);
      return li('#/supply/order/' + o.id, o.title, S.esc(o.id) + ' · ' + S.esc(S.partyName(o.vendorId)), chip(S.statusLabel(o), S.tone(o.status)) + ' ' + chip(S.lineLabel(ln.lineStatus)) + (open ? ' ' + chip('售后处理中', 'terra') : ''));
    }).join('') || '<p class="muted center">还没有记录</p>') + '</div>'
      + S.COMPLIANCE.map(function (c) { return '<p class="small muted">· ' + S.esc(c) + '</p>'; }).join('')
      + '</div>';
  }
  function detail(id) {
    const o = S.orderById(db(), id);
    const ln = o && mineLine(o);
    if (!o || !ln) return navbar({ title: '供货进度', back: 1 }) + '<div class="pad"><p>这张单不在陈恩慈的记录里。</p><a class="btn outline block" href="#/supply">回认领履约</a></div>';
    const cases = S.casesOf(db(), o.id);
    const can = S.actionsFor(db(), o, ME).some(function (a) { return a.id === 'apply_as'; });
    const grace = ln.agp ? ('奉献 ' + S.agp(ln.agp) + ' → 恩典金 ' + S.num(ln.grc) + ' GRC，圣爱果 ' + S.num(ln.fruit)) : ('消耗恩典金 ' + S.num(ln.grc) + ' GRC');
    return navbar({ title: '供货进度', back: 1 }) + '<div class="pad">'
      + '<div class="sp-hero"><img alt="" src="' + S.asset(o.img, 'app') + '"><div><b>' + S.esc(o.title) + '</b><div>' + chip(S.statusLabel(o), S.tone(o.status)) + '</div></div></div>'
      + '<div class="card pad16"><b>我的这一份</b><p>' + ln.qty + ' ' + S.esc(o.unit) + ' · 领取码 <code>' + S.esc(ln.code) + '</code></p><p>' + grace + '</p><p class="small muted">恩典金（GRC）仅可兑换实物，不可提现、不可转让。</p>' + chip(S.lineLabel(ln.lineStatus), ln.lineStatus === 'picked' || ln.lineStatus === 'verified' ? 'sage' : ln.lineStatus === 'damaged' ? 'terra' : '') + '</div>'
      + '<div class="card pad16"><b>' + (o.kind === 'origin' ? '履约进度' : '到货与领取') + '</b>'
      + (o.pathPending ? '<div class="sp-note"><span class="sp-pend">待定</span> 商家货的路径还没拍板，本单只演示其中一种。</div>' : '')
      + steps(o)
      + (o.customs && o.customs.exception ? '<div class="sp-note">' + S.esc(o.customs.exception) + '</div>' : '')
      + (o.partial ? '<div class="sp-note">部分到货 ' + o.partial.arrived + ' / ' + o.partial.total + '。未到部分怎么领，待定。</div>' : '')
      + (o.damage ? '<div class="sp-note">破损 ' + o.damage.qty + '：' + S.esc(o.damage.note) + '</div>' : '')
      + '</div>'
      + '<div class="card pad16"><b>供货方</b><p>' + S.esc(S.vendorTypeLabel(o.vendorType)) + ' · ' + S.esc(S.partyName(o.vendorId)) + '</p><p class="small muted">同工机构/产地节点：演示，尚未签约</p>'
      + (o.tracking ? '<p class="small">物流 ' + S.esc(o.courier) + ' ' + S.esc(o.tracking) + ' · 接口演示，尚未对接</p>' : '')
      + '<p class="small"><a href="../admin/v7.html#/sp_order/' + o.id + '">牧区后台 v7 同一张单</a>' + (o.kind === 'merchant' ? ' · <a href="../merchant/#/order/' + o.id + '">商家端</a>' : '') + '</p></div>'
      + '<div class="card pad16"><b>售后 / 退换</b>'
      + (cases.length ? cases.map(function (c) { return '<p><b>' + S.esc(c.id) + '</b> ' + S.esc(S.AS_TYPE[c.type]) + ' · ' + S.esc(S.AS_STATUS[c.status]) + '<br>' + S.esc(c.title) + (c.resolution ? '<br><span class="small muted">' + S.esc(c.resolution) + '</span>' : '') + '</p>'; }).join('') : '<p class="small muted">还没有申请。</p>')
      + (can ? '<form data-sp-as="' + o.id + '"><label class="fld"><span>类型</span><select name="type"><option value="exchange">退换</option><option value="resend">补发</option><option value="partial">部分到货</option></select></label><label class="fld"><span>数量</span><input name="qty" type="number" min="1" value="1"></label><label class="fld"><span>说明</span><textarea name="note" rows="2" placeholder="花色不符、破损或少到"></textarea></label><p class="small muted">谁来终裁、补发运费谁出：待定。提交后牧区后台能看到同一单号。</p><button class="btn gold block" type="submit">提交申请</button></form>' : '')
      + '</div><p class="small muted center">演示，未上链 · 实际法币结算与合规方案待定</p></div>';
  }
  function afterPage() {
    const ids = mine().map(function (o) { return o.id; });
    const cases = db().aftersales.filter(function (c) { return ids.indexOf(c.orderId) >= 0; });
    return navbar({ title: '售后 / 退换', back: 1 }) + '<div class="pad"><div class="sp-note">退换、补发、部分到货。终裁规则待定。和牧区后台是同一张售后单。</div><div class="list">'
      + (cases.map(function (c) {
        const o = S.orderById(db(), c.orderId);
        return li('#/supply/order/' + c.orderId, (S.AS_TYPE[c.type] || '') + ' · ' + c.id, S.esc(c.title), chip(S.AS_STATUS[c.status] || c.status, c.status === 'done' ? 'sage' : 'terra') + (o ? ' ' + chip(o.id) : ''));
      }).join('') || '<p class="muted center">还没有售后</p>')
      + '</div></div>';
  }
  function bindDetail(sc) {
    const form = sc.querySelector('[data-sp-as]');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      data.orderId = form.getAttribute('data-sp-as');
      const d = db();
      const res = S.apply(d, ME, 'apply_as', data);
      if (!res.ok) toast(res.error);
      else { S.save(d); toast('已提交，牧区后台能看到'); route2(); }
    });
  }

  function patch(src, alter) {
    const r = ROUTES.find(function (x) { return x.re && x.re.source === src; });
    if (!r) { console.warn('v12 missing route', src); return; }
    const prev = r.render;
    r.render = function () {
      const h = prev.apply(this, arguments);
      return alter(h);
    };
  }
  const entry = '<div class="group-h">厂商供货</div><div class="list">'
    + '<a class="li" href="#/supply"><div class="sq-ico gold">' + ai('gift', 22) + '</div><div class="li-b"><div class="li-t"><b>认领履约进度</b></div><div class="li-s">产地备货、分箱、清关、到港、签收、主日领取</div></div><span class="chev">' + ai('chev', 16) + '</span></a>'
    + '<a class="li" href="#/supply/grace"><div class="sq-ico wine">' + ai('gift', 22) + '</div><div class="li-b"><div class="li-t"><b>恩典角 · 商家到货</b></div><div class="li-s">合作商家供货的在途、领取和核销</div></div><span class="chev">' + ai('chev', 16) + '</span></a>'
    + '<a class="li" href="#/me/aftersale"><div class="sq-ico">' + ai('doc', 22) + '</div><div class="li-b"><div class="li-t"><b>售后 / 退换</b></div><div class="li-s">退换、补发、部分到货</div></div><span class="chev">' + ai('chev', 16) + '</span></a>'
    + '</div>';
  patch('^\\/me$', function (h) {
    if (h.indexOf('认领履约进度') >= 0) return h;
    return h.replace('<div class="group-h">更多</div>', entry + '<div class="group-h">更多</div>');
  });
  patch('^\\/me\\/claims$', function (h) {
    if (h.indexOf('data-sp-claims') >= 0) return h;
    const rows = mine('origin').map(function (o) {
      const ln = mineLine(o);
      return '<a class="card nd-mine" href="#/supply/order/' + o.id + '" style="display:block;text-decoration:none;color:inherit"><div class="nd-mine-h"><div class="li-b"><b>' + S.esc(o.title) + '</b><small>' + S.esc(o.id) + ' · ' + S.esc(S.lineLabel(ln.lineStatus)) + '</small></div>' + chip(S.statusLabel(o), S.tone(o.status)) + '</div></a>';
    }).join('');
    return h.replace('演示领取码', '<div data-sp-claims><div class="group-h">厂商供货进度</div>' + rows + '<a class="btn outline block" href="#/supply">查看全部履约</a></div>演示领取码');
  });
  patch('^\\/corner\\/([\\w-]+)$', function (h) {
    if (h.indexOf('data-sp-corner') >= 0) return h;
    return h + '<div class="pad" data-sp-corner><a class="btn outline block" href="#/supply/grace">我的商家供货 · 到货和领取</a></div>';
  });

  function wrap(html) { return typeof v11Copy === 'function' ? v11Copy(html) : html; }
  defRoute(/^\/supply$/, { tab: 'me', render: function () { return wrap(listPage('origin')); } });
  defRoute(/^\/supply\/grace$/, { tab: 'me', render: function () { return wrap(listPage('merchant')); } });
  defRoute(/^\/supply\/order\/(SO-[\w-]+)$/, { tab: 'me', render: function (m) { return wrap(detail(m[1])); }, bind: bindDetail });
  defRoute(/^\/me\/aftersale$/, { tab: 'me', render: function () { return wrap(afterPage()); } });
  try { route(); } catch (e) { console.error(e); }
})();
