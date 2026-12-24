/* 供货单统一口径。各端读同一张单时，状态、摘要和下一步都从这里取。 */
(function () {
  const S = window.SAG_SUPPLY;
  const STEPS = [
    ['prepare', '产地备货'],
    ['boxed', '分箱'],
    ['customs', '清关'],
    ['port', '到港'],
    ['receive', '执事签收'],
    ['sunday', '主日领取']
  ];
  const ORDER = ['await_full', 'review', 'returned', 'accept', 'rejected', 'prepare', 'boxed', 'shipped', 'customs', 'customs_hold', 'port', 'partial', 'receive', 'ready_verify', 'sunday', 'done'];

  function rank(status) {
    const i = ORDER.indexOf(status);
    return i < 0 ? 0 : i;
  }

  function nextText(order, role) {
    const s = order.status;
    if (s === 'await_full') return '继续等候本堂认领满额，满额前不能整箱发运。';
    if (s === 'review') return role === 'platform' ? '审核这张供货单，通过或退回。' : '等待平台审核。';
    if (s === 'returned') return '按退回说明改完后重新提交。';
    if (s === 'accept') return role === 'origin' || role === 'merchant' ? '确认接单，或填写原因婉拒。' : '等待供货方接单。';
    if (s === 'rejected') return '供货方已婉拒。转单规则待定。';
    if (s === 'prepare') return order.kind === 'origin' ? '备货完成后确认分箱。' : '备货后发货或开放核销。';
    if (s === 'boxed') return '填写运单并发运。接口演示，尚未对接。';
    if (s === 'shipped') return order.kind === 'origin' ? '等待登记清关。' : '等待牧区确认到货。';
    if (s === 'customs') return '清关完成后标记到港。';
    if (s === 'customs_hold') return '清关异常。补件责任待定，可登记部分到货。';
    if (s === 'port') return '通知牧区签收。';
    if (s === 'partial') return '已到部分可以签收。未到部分如何领取，待定。';
    if (s === 'receive') return role === 'deacon' ? '核对箱数并签收。破损要当场登记。' : '等待执事签收。';
    if (s === 'ready_verify') return '用兑换码核销。路径待定。';
    if (s === 'sunday') return role === 'believer' ? '主日凭领取码领取。领取码只作凭证，不涉及资金流转。' : '按领取码核销，全部领完后结束分发。';
    if (s === 'done') return '这张单已完成。';
    return '查看履约进度。';
  }

  function summary(order) {
    const label = S.statusLabel(order);
    if (order.damage) return label + ' · 已登记破损 ' + order.damage.qty;
    if (order.partial) return label + ' · 已到 ' + order.partial.arrived + ' / ' + order.partial.total;
    if (order.customs && order.customs.exception) return label + ' · ' + order.customs.exception;
    return label + ' · ' + (order.qty || 0) + (order.unit || '');
  }

  function timeline(order) {
    const cur = rank(order.status);
    const logs = order.logs || [];
    return STEPS.map(function (step) {
      const hit = logs.find(function (l) { return (l.text || '').indexOf(step[1]) >= 0; });
      const done = rank(step[0]) <= cur && order.status !== 'await_full' && order.status !== 'review';
      return {
        label: step[1],
        at: hit ? hit.at : (done ? '已完成' : '未到'),
        who: hit ? hit.actor : (done ? '履约记录' : '—'),
        done: done
      };
    });
  }

  function codeOf(order, whoId) {
    const line = (order.lines || []).find(function (l) { return !whoId || l.whoId === whoId; }) || (order.lines || [])[0];
    return line ? line.code : '';
  }

  window.STUDIO_STORY = {
    label: function (order) { return S.statusLabel(order); },
    summary: summary,
    next: nextText,
    timeline: timeline,
    codeOf: codeOf
  };
})();
