/* 圣爱工坊 · 厂商供货演示数据与状态机（App v12 / 牧区后台 v7 / 合作商家端）
   只供可点击原型。不接真实支付、不写真实上链。
   同源 localStorage 键 sag_supply_v12。三端读写同一份数据。
   已定规则写在字段里；未拍板的一律 pending / 待定，不要当成已实现的业务规则。
*/
(function (root) {
  'use strict';
  const KEY = 'sag_supply_v12';
  const VERSION = 1;
  const VERSE = '「捐得乐意的人是神所喜爱的……使你们凡事富足，可以多多施舍。」';
  const VERSE_REF = '哥林多后书 9:6–11';
  const COMPLIANCE = [
    '演示，未上链',
    '恩典金（GRC）仅可兑换实物，不可提现、不可转让',
    '同工机构/产地节点：演示，尚未签约',
    '实际法币结算与合规方案待定'
  ];

  const PARTIES = {
    'o-bmt': { id: 'o-bmt', type: 'origin', name: '邦美蜀西原教会', short: '邦美蜀', city: '邦美蜀', country: '越南', lead: '示例牧者 阮文恩', roleName: '牧区管理员', parishId: 'p4' },
    'o-dalat': { id: 'o-dalat', type: 'origin', name: '郎边 K\'Ho 织布姊妹小组', short: '郎边', city: '大叻', country: '越南', lead: '示例 · H\'Liên 姊妹', roleName: '牧区管理员', parishId: null },
    's-syd': { id: 's-syd', type: 'steward', name: '悉尼恩典堂', short: '悉尼', city: '悉尼', country: '澳大利亚', lead: '示例 · 许姊妹', pastor: '示例牧者 林恩慈', roleName: '牧区执事', parishId: 'p1' },
    's-sgp': { id: 's-sgp', type: 'steward', name: '新加坡河畔福音堂', short: '新加坡', city: '新加坡', country: '新加坡', lead: '示例 · 黄姊妹', pastor: '示例牧者 王以琳', roleName: '牧区执事', parishId: 'p3' },
    's-tor': { id: 's-tor', type: 'steward', name: '多伦多恩典华人团契', short: '多伦多', city: '多伦多', country: '加拿大', lead: '示例 · 何姊妹', pastor: '示例 · 多伦多主任牧师', roleName: '牧区执事', parishId: 'p2' },
    'm-bne': { id: 'm-bne', type: 'merchant', name: '绿篮亚洲杂货', short: '绿篮', city: '布里斯班', country: '澳大利亚', lead: '示例商家 · 吴老板', roleName: '合作商家', node: true },
    'm-hcm': { id: 'm-hcm', type: 'merchant', name: '西贡手作坊', short: '西贡手作', city: '胡志明市', country: '越南', lead: '示例商家 · Lan 姊妹', roleName: '合作商家', node: true }
  };

  const STATUS = {
    await_full: '未满额 · 尚未整箱',
    review: '待平台审核',
    returned: '平台已退回',
    accept: '待供货方接单',
    rejected: '供货方已婉拒',
    prepare: '备货中',
    boxed: '已分箱',
    shipped: '已发运',
    customs: '清关中',
    customs_hold: '清关异常',
    port: '已到港',
    partial: '部分到货',
    receive: '待签收',
    ready_verify: '待分发节点核销',
    sunday: '主日领取中',
    done: '已完成'
  };

  const AS_TYPE = { exchange: '退换', resend: '补发', partial: '部分到货' };
  const AS_STATUS = { open: '处理中', done: '已登记结果' };

  const OPEN = [
    { id: 'Q1', title: '谁发起商家采购', detail: '平台、认领牧区，还是信徒在恩典角兑换后才生成商家供货单，尚未确定。原型里的「平台代发起」只是演示路径。' },
    { id: 'Q2', title: '商家如何接单发货', detail: '是否必须先经过平台审核、商家才能看见单据，以及发货时限，尚未确定。' },
    { id: 'Q3', title: '商家货物送到哪里', detail: '发往认领牧区，还是由商家自己的认证分发节点核销，或两种并存，尚未确定。原型并列了两条演示路径。' },
    { id: 'Q4', title: '商家分发节点与教会见证如何分工', detail: '核销算不算领取、教会要不要另做见证，尚未确定。' },
    { id: 'Q5', title: '跨境商家货要不要清关', detail: '清关异常时单证由谁补，尚未确定。产地整箱的清关登记是演示操作，不是已经定下的责任人。' },
    { id: 'Q6', title: '是否向产地预付款', detail: '预付比例、冲销方式都未定。原型没有预付款按钮。' },
    { id: 'Q7', title: '产地确认时限', detail: '接单要在多久内确认、超时是否自动转单，尚未确定。原型不显示倒计时。' },
    { id: 'Q8', title: '结汇是否需要长执联署', detail: '牧区后台 v6 的牧养津贴和恩典角结算已有「平台核对 → 长执联署」。供货货款结汇要不要沿用，尚未确定。原型里的联署只记一笔演示，不作为结汇条件。' },
    { id: 'Q9', title: '结汇的币种与法币通道', detail: '实际法币结算与合规方案待定。金额用 AGP 演示。' },
    { id: 'Q10', title: '婉拒后的转单规则', detail: '可以转给哪些供货方、要不要对方事先同意，尚未确定。' },
    { id: 'Q11', title: '破损与补发的责任', detail: '运费由谁承担、货损算产地、物流还是牧区，尚未确定。' },
    { id: 'Q12', title: '部分到货怎么领取、怎么结汇', detail: '已到的部分能否先领取，未到的部分是否单独结汇，尚未确定。' },
    { id: 'Q13', title: '试箱如何结汇', detail: '正式提案未满额不可结汇，这一条已定。秋季试箱算不算另一笔可结汇批次，尚未确定。' },
    { id: 'Q14', title: '商家集采的结算周期与单价', detail: '是否另有服务费，尚未确定。约 10 GRC ≈ 1 AGP 只是恩典角兑换的演示口径，不是商家合同价。' },
    { id: 'Q15', title: '售后由谁终裁', detail: '平台、认领牧区、供货方三方如何收场，尚未确定。' }
  ];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function party(id) { return PARTIES[id] || null; }
  function partyName(id) { const p = party(id); return p ? p.name : '—'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) {
    const v = Math.round((+n || 0) * 100) / 100;
    return v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }
  function agp(n) { return num(n) + ' AGP'; }
  function now() {
    const d = new Date();
    const p = function (x) { return String(x).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function vendorTypeLabel(t) { return t === 'merchant' ? '合作商家' : '产地牧区'; }
  function statusLabel(order) {
    if (!order) return '';
    if (order.kind === 'merchant' && order.path === 'procure' && order.status === 'sunday') return '待教会见证领取';
    if (order.kind === 'merchant' && order.status === 'accept') return '待商家接单';
    if (order.kind === 'origin' && order.status === 'accept') return '待产地接单';
    return STATUS[order.status] || order.status;
  }
  function tone(status) {
    if (status === 'done' || status === 'sunday') return 'sage';
    if (status === 'customs_hold' || status === 'rejected' || status === 'returned' || status === 'partial') return 'terra';
    if (status === 'await_full' || status === 'review' || status === 'accept' || status === 'ready_verify') return 'gold';
    return 'umber';
  }

  function line(partial) {
    return Object.assign({ whoId: 'me', lineStatus: 'in_fulfillment', agp: 0, grc: 0, fruit: 0 }, partial);
  }

  function seed() {
    const orders = [
      {
        id: 'SO-2604', kind: 'origin', path: 'box', pathPending: false,
        vendorId: 'o-bmt', vendorType: 'origin', destId: 's-syd', witnessId: 's-syd',
        proposalId: 'np1', title: '2026 春季西原埃德族教会精品咖啡', unit: '包',
        qty: 200, claimed: 520, batchTotal: 800, full: false,
        price: { sale: 13, origin: 10, freight: 3, pay: 6 },
        freightPayer: '认领牧区',
        boxCount: 0, boxes: [], tracking: '', courier: '',
        img: 'coffee',
        customs: { needed: true, exception: '' },
        damage: null, partial: null,
        settlementId: 'SET-NP1',
        status: 'await_full',
        pendingNotes: ['未满额，不生成可发运的整箱，也不结汇。'],
        lines: [
          line({ id: 'L-2604-1', who: '示例 · 陈恩慈', qty: 4, code: 'NODE-SYD-0418', lineStatus: 'await_full', agp: 52, grc: 52, fruit: 5.2 })
        ],
        unnamedQty: 196,
        logs: [
          { at: '2026-12-01 10:12', actor: '示例 · 陈恩慈', text: '参与本堂拼单 4 包。销货价 13 AGP / 包。' },
          { at: '2026-11-28 09:00', actor: '示例 · 许姊妹', text: '悉尼恩典堂认领 200 包。整箱要等提案满额。' }
        ]
      },
      {
        id: 'SO-2610', kind: 'origin', path: 'box', pathPending: false,
        vendorId: 'o-bmt', vendorType: 'origin', destId: 's-syd', witnessId: 's-syd',
        proposalId: 'np1-sample', title: '西原咖啡 · 悉尼样品整箱', unit: '包',
        qty: 20, claimed: 20, batchTotal: 20, full: true,
        price: { sale: 13, origin: 10, freight: 3, pay: 6 },
        freightPayer: '认领牧区',
        boxCount: 1, boxes: [], tracking: '', courier: '', kgPerBox: 5,
        img: 'coffee',
        customs: { needed: true, exception: '' },
        damage: null, partial: null,
        settlementId: 'SET-SMP',
        status: 'accept',
        pendingNotes: ['产地确认时限待定。'],
        lines: [
          line({ id: 'L-2610-1', who: '示例 · 陈恩慈', qty: 1, code: 'NODE-SYD-0510', lineStatus: 'in_fulfillment', agp: 13, grc: 13, fruit: 1.3 })
        ],
        unnamedQty: 19,
        logs: [
          { at: '2026-12-16 15:40', actor: '平台运营与客服（示例）', text: '样品箱已满额。审核通过，等待邦美蜀接单。' },
          { at: '2026-12-16 11:05', actor: '示例 · 陈恩慈', text: '参与样品箱 1 包。' }
        ]
      },
      {
        id: 'SO-2601', kind: 'origin', path: 'box', pathPending: false,
        vendorId: 'o-dalat', vendorType: 'origin', destId: 's-syd', witnessId: 's-syd',
        proposalId: 'np2', title: '郎边 K\'Ho 手织圣经书套 · 悉尼整箱', unit: '件',
        qty: 120, claimed: 300, batchTotal: 300, full: true,
        price: { sale: 40, origin: 30, freight: 10, pay: 18 },
        freightPayer: '认领牧区',
        boxCount: 3,
        boxes: [
          { id: 'SO-2601-B1', kg: 18, status: 'received' },
          { id: 'SO-2601-B2', kg: 18, status: 'received' },
          { id: 'SO-2601-B3', kg: 18, status: 'received' }
        ],
        tracking: 'DHL4820117735', courier: 'DHL',
        img: 'weave',
        customs: { needed: true, exception: '' },
        damage: null, partial: null,
        settlementId: 'SET-NP2',
        status: 'sunday',
        pendingNotes: [],
        lines: [
          line({ id: 'L-2601-1', who: '示例 · 陈恩慈', qty: 2, code: 'NODE-SYD-0307', lineStatus: 'await_pickup', agp: 80, grc: 80, fruit: 8 }),
          line({ id: 'L-2601-2', who: '示例 · 林弟兄', whoId: 'lin', qty: 1, code: 'NODE-SYD-0311', lineStatus: 'picked', agp: 40, grc: 40, fruit: 4, pickedAt: '2026-12-06 12:14' })
        ],
        unnamedQty: 117,
        logs: [
          { at: '2026-12-06 12:14', actor: '示例 · 许姊妹', text: '核销领取码 NODE-SYD-0311（示例 · 林弟兄）。' },
          { at: '2026-12-03 11:20', actor: '示例 · 许姊妹', text: '整箱签收 3 箱，未登记破损。进入主日领取。' },
          { at: '2026-11-28 16:00', actor: '平台运营与客服（示例）', text: '清关完成，货已到港。' },
          { at: '2026-11-25 09:30', actor: '示例 · H\'Liên 姊妹', text: 'DHL 上门揽收，运单 DHL4820117735。' },
          { at: '2026-11-24 18:00', actor: '示例 · H\'Liên 姊妹', text: '按悉尼认领数量分成 3 箱。' }
        ]
      },
      {
        id: 'SO-2602', kind: 'origin', path: 'box', pathPending: false,
        vendorId: 'o-dalat', vendorType: 'origin', destId: 's-sgp', witnessId: 's-sgp',
        proposalId: 'np2', title: '郎边 K\'Ho 手织圣经书套 · 新加坡整箱', unit: '件',
        qty: 80, claimed: 300, batchTotal: 300, full: true,
        price: { sale: 40, origin: 30, freight: 10, pay: 18 },
        freightPayer: '认领牧区',
        boxCount: 2,
        boxes: [
          { id: 'SO-2602-B1', kg: 18, status: 'held' },
          { id: 'SO-2602-B2', kg: 18, status: 'transit' }
        ],
        tracking: 'DHL4820117902', courier: 'DHL',
        img: 'weave',
        customs: { needed: true, exception: '新加坡清关抽检：2 箱中 1 箱随附文件待补。由谁补交单证，待定。' },
        damage: null,
        partial: null,
        settlementId: 'SET-NP2',
        status: 'customs_hold',
        pendingNotes: ['清关异常的单证由谁提交，待定。', '部分到货后如何领取、如何结汇，待定。'],
        lines: [
          line({ id: 'L-2602-1', who: '示例 · 黄姊妹', whoId: 'huang', qty: 2, code: 'NODE-SGP-0188', lineStatus: 'in_fulfillment', agp: 80, grc: 80, fruit: 8 })
        ],
        unnamedQty: 78,
        logs: [
          { at: '2026-12-02 14:10', actor: '平台运营与客服（示例）', text: '登记清关异常：1 箱文件待补。责任人待定。' },
          { at: '2026-11-27 10:00', actor: '示例 · H\'Liên 姊妹', text: '已发运，运单 DHL4820117902。' }
        ]
      },
      {
        id: 'SO-2605', kind: 'origin', path: 'box', pathPending: false,
        vendorId: 'o-dalat', vendorType: 'origin', destId: 's-tor', witnessId: 's-tor',
        proposalId: 'np2', title: '郎边 K\'Ho 手织圣经书套 · 多伦多整箱', unit: '件',
        qty: 100, claimed: 300, batchTotal: 300, full: true,
        price: { sale: 40, origin: 30, freight: 10, pay: 18 },
        freightPayer: '认领牧区',
        boxCount: 3,
        boxes: [
          { id: 'SO-2605-B1', kg: 15, status: 'received' },
          { id: 'SO-2605-B2', kg: 15, status: 'received' },
          { id: 'SO-2605-B3', kg: 15, status: 'received' }
        ],
        tracking: '1Z88E14A0391', courier: 'UPS',
        img: 'weave',
        customs: { needed: true, exception: '' },
        damage: null, partial: null,
        settlementId: 'SET-NP2',
        status: 'done',
        pendingNotes: [],
        lines: [
          line({ id: 'L-2605-1', who: '示例 · 何姊妹', whoId: 'he', qty: 2, code: 'NODE-TOR-0201', lineStatus: 'picked', agp: 80, grc: 80, fruit: 8, pickedAt: '2026-12-08 13:05' })
        ],
        unnamedQty: 98,
        logs: [
          { at: '2026-12-08 13:40', actor: '示例 · 何姊妹', text: '本堂分发结束。' },
          { at: '2026-12-04 16:00', actor: '示例 · 何姊妹', text: '整箱签收 3 箱。' }
        ]
      },
      {
        id: 'SO-2603', kind: 'origin', path: 'box', pathPending: false,
        vendorId: 'o-bmt', vendorType: 'origin', destId: 's-syd', witnessId: 's-syd',
        proposalId: 'np3-trial', title: '西原蜂蜜 · 秋季试箱', unit: '罐',
        qty: 24, claimed: 24, batchTotal: 24, full: true,
        price: { sale: 15, origin: 12, freight: 3, pay: 7.2 },
        freightPayer: '认领牧区',
        boxCount: 1,
        boxes: [{ id: 'SO-2603-B1', kg: 16, status: 'received' }],
        tracking: 'DHL4820099110', courier: 'DHL',
        img: 'honey',
        customs: { needed: true, exception: '' },
        damage: { qty: 1, note: '1 罐蜂蜜裂损。补发运费与责任归属待定。', at: '2026-12-05 18:40' },
        partial: null,
        settlementId: 'SET-HNY',
        status: 'sunday',
        pendingNotes: ['试箱是否单独结汇，待定。', '破损补发的运费与责任，待定。'],
        lines: [
          line({ id: 'L-2603-1', who: '示例 · 陈恩慈', qty: 1, code: 'NODE-SYD-HNY-0188', lineStatus: 'damaged', agp: 15, grc: 15, fruit: 1.5 }),
          line({ id: 'L-2603-2', who: '示例 · 周姊妹', whoId: 'zhou', qty: 1, code: 'NODE-SYD-HNY-0190', lineStatus: 'await_pickup', agp: 15, grc: 15, fruit: 1.5 })
        ],
        unnamedQty: 22,
        logs: [
          { at: '2026-12-05 18:40', actor: '示例 · 许姊妹', text: '签收时登记破损 1 罐，已开售后 AS-2603。完好的罐可以继续主日领取。' },
          { at: '2026-12-04 12:10', actor: '示例 · 许姊妹', text: '试箱到货。' }
        ]
      },
      {
        id: 'SO-2606', kind: 'merchant', path: 'procure', pathPending: true,
        vendorId: 'm-bne', vendorType: 'merchant', destId: 's-syd', witnessId: 's-syd',
        proposalId: null, title: '蜂蜡香薰蜡烛 · 集采发往悉尼', unit: '支',
        qty: 12, claimed: 12, batchTotal: 12, full: true,
        price: { sale: 0, origin: 0, freight: 0, pay: 0, grc: 180, demoAgp: 18 },
        freightPayer: '待定',
        boxCount: 1, boxes: [], tracking: 'DEMOBNE12081', courier: '国内演示物流',
        img: 'merchant',
        customs: { needed: false, exception: '', note: '布里斯班到悉尼，原型按境内运输演示。跨境商家货是否清关，待定。' },
        damage: null, partial: null,
        settlementId: 'SET-MER-BNE-202612',
        status: 'shipped',
        pendingNotes: ['谁发起采购，待定。本单演示为平台运营代发起。', '送到认领牧区只是其中一条演示路径。', '集采单价与运费由谁承担，待定。'],
        lines: [
          line({ id: 'L-2606-1', who: '示例 · 陈恩慈', qty: 1, code: 'GRACE-SYD-0618', lineStatus: 'in_transit', agp: 0, grc: 180, fruit: 0 })
        ],
        unnamedQty: 11,
        logs: [
          { at: '2026-12-12 09:20', actor: '示例商家 · 吴老板', text: '已发往悉尼恩典堂。运单 DEMOBNE12081。送达规则仍待定。' },
          { at: '2026-12-11 16:00', actor: '示例商家 · 吴老板', text: '接单并开始备货。' },
          { at: '2026-12-11 10:00', actor: '平台运营与客服（示例）', text: '代发起集采（谁发起采购：待定），审核通过。' }
        ]
      },
      {
        id: 'SO-2607', kind: 'merchant', path: 'node', pathPending: true,
        vendorId: 'm-bne', vendorType: 'merchant', destId: 'm-bne', witnessId: 's-syd',
        proposalId: null, title: '橄榄木小十字架 · 商家分发节点', unit: '件',
        qty: 1, claimed: 1, batchTotal: 1, full: true,
        price: { sale: 0, origin: 0, freight: 0, pay: 0, grc: 200, demoAgp: 20 },
        freightPayer: '待定',
        boxCount: 0, boxes: [], tracking: '', courier: '',
        img: 'merchant',
        customs: { needed: false, exception: '' },
        damage: null, partial: null,
        settlementId: 'SET-MER-BNE-202612',
        status: 'ready_verify',
        pendingNotes: ['领取地点待定。本单演示为到绿篮门店核销。', '教会如何见证，待定。核销后信徒端直接显示已核销，不等待尚未定下的见证步骤。'],
        lines: [
          line({ id: 'L-2607-1', who: '示例 · 陈恩慈', qty: 1, code: 'GRACE-BNE-2218', lineStatus: 'await_verify', agp: 0, grc: 200, fruit: 0 })
        ],
        unnamedQty: 0,
        logs: [
          { at: '2026-12-14 11:30', actor: '示例商家 · 吴老板', text: '货已备好，等待核销兑换码 GRACE-BNE-2218。' },
          { at: '2026-12-13 19:05', actor: '示例 · 陈恩慈', text: '用 200 恩典金兑换。路径按商家分发节点演示，规则待定。' }
        ]
      },
      {
        id: 'SO-2608', kind: 'merchant', path: 'procure', pathPending: true,
        vendorId: 'm-hcm', vendorType: 'merchant', destId: 's-syd', witnessId: 's-syd',
        proposalId: null, title: '灵修笔记本（亚麻封面）· 集采', unit: '本',
        qty: 40, claimed: 40, batchTotal: 40, full: true,
        price: { sale: 0, origin: 0, freight: 0, pay: 0, grc: 150, demoAgp: 15 },
        freightPayer: '待定',
        boxCount: 2, boxes: [], tracking: '', courier: '',
        img: 'pack',
        customs: { needed: null, exception: '', note: '胡志明市到悉尼是否清关，待定。' },
        damage: null, partial: null,
        settlementId: 'SET-MER-HCM-202612',
        status: 'review',
        pendingNotes: ['谁发起采购，待定。本单停在平台审核，用来演示转给商家之前的一步。', '跨境清关待定。'],
        lines: [],
        unnamedQty: 40,
        logs: [
          { at: '2026-12-17 09:00', actor: '平台运营与客服（示例）', text: '集采单已生成，等待平台审核。发起人规则待定。' }
        ]
      },
      {
        id: 'SO-2609', kind: 'merchant', path: 'procure', pathPending: true,
        vendorId: 'm-hcm', vendorType: 'merchant', destId: 's-syd', witnessId: 's-syd',
        proposalId: null, title: '亚洲公平贸易茶 · 11 月已分发', unit: '袋',
        qty: 20, claimed: 20, batchTotal: 20, full: true,
        price: { sale: 0, origin: 0, freight: 0, pay: 0, grc: 90, demoAgp: 9 },
        freightPayer: '待定',
        boxCount: 1,
        boxes: [{ id: 'SO-2609-B1', kg: 4, status: 'received' }],
        tracking: 'DEMOHCM1102', courier: '国内演示物流',
        img: 'merchant',
        customs: { needed: null, exception: '' },
        damage: null, partial: null,
        settlementId: 'SET-MER-HCM-202612',
        status: 'done',
        pendingNotes: ['本单用来对账。结算周期待定。'],
        lines: [
          line({ id: 'L-2609-1', who: '示例 · 周姊妹', whoId: 'zhou', qty: 1, code: 'GRACE-SYD-1108', lineStatus: 'picked', agp: 0, grc: 90, fruit: 0, pickedAt: '2026-11-30 12:20' })
        ],
        unnamedQty: 19,
        logs: [
          { at: '2026-11-30 12:40', actor: '示例 · 许姊妹', text: '本堂见证领取结束（演示）。' }
        ]
      }
    ];

    const settlements = [
      {
        id: 'SET-NP1', kind: 'origin', vendorId: 'o-bmt', proposalId: 'np1',
        title: '西原精品咖啡 · 产地结汇',
        eligible: false, lockReason: '未满额，暂不向产地合作社结汇。已认领 520 / 800 包。',
        qty: 800, payPerUnit: 6, amountAgp: 4800, grc: 0,
        status: 'locked', orders: ['SO-2604'],
        prepay: null, confirmDeadline: null, cosignRequired: null,
        note: '满额后才结汇。是否预付款、产地确认时限、是否需要长执联署，都待定。'
      },
      {
        id: 'SET-NP2', kind: 'origin', vendorId: 'o-dalat', proposalId: 'np2',
        title: '郎边手织圣经书套 · 产地结汇',
        eligible: true, lockReason: '',
        qty: 300, payPerUnit: 18, amountAgp: 5400, grc: 0,
        status: 'ready', orders: ['SO-2601', 'SO-2602', 'SO-2605'],
        prepay: null, confirmDeadline: null, cosignRequired: null,
        warning: '提案已满额，满足「满额后才结汇」。其中新加坡 1 箱仍在清关异常。异常未了结汇要不要推迟，待定。原型不把清关完成写成额外门槛。',
        note: '结汇对象是整批提案，不是单个牧区的箱子。国际运费由认领牧区承担，不进这笔货款。'
      },
      {
        id: 'SET-SMP', kind: 'origin', vendorId: 'o-bmt', proposalId: 'np1-sample',
        title: '西原咖啡样品箱 · 产地结汇',
        eligible: true, lockReason: '',
        qty: 20, payPerUnit: 6, amountAgp: 120, grc: 0,
        status: 'ready', orders: ['SO-2610'],
        prepay: null, confirmDeadline: null, cosignRequired: null,
        warning: '样品箱已满额。货可能还在履约。是否必须到货后才结汇，待定。原型只把「满额」当作门槛。',
        note: '是否预付款、是否需要长执联署，待定。'
      },
      {
        id: 'SET-HNY', kind: 'origin', vendorId: 'o-bmt', proposalId: 'np3-trial',
        title: '西原蜂蜜试箱 · 产地结汇',
        eligible: false, lockReason: '试箱是否单独结汇，待定。正式提案未满额不可结汇的规则仍然有效。',
        qty: 24, payPerUnit: 7.2, amountAgp: 172.8, grc: 0,
        status: 'locked', orders: ['SO-2603'],
        prepay: null, confirmDeadline: null, cosignRequired: null,
        note: '不要把试箱自动并进尚未满额的正式蜂蜜提案。'
      },
      {
        id: 'SET-MER-BNE-202611', kind: 'merchant', vendorId: 'm-bne', proposalId: null,
        title: '绿篮亚洲杂货 · 2026-11 集采对账',
        eligible: true, lockReason: '',
        qty: 0, payPerUnit: 0, amountAgp: 240, grc: 2400,
        status: 'demo_settled', orders: [],
        settledAt: '2026-12-05', settledBy: '平台运营与客服（示例）',
        prepay: null, confirmDeadline: null, cosignRequired: null,
        note: '历史演示单，对应牧区后台 v6 的商家结算记录。2400 GRC 按约 10 GRC ≈ 1 AGP 折成 240 AGP，只是恩典角兑换口径。合同单价待定。'
      },
      {
        id: 'SET-MER-BNE-202612', kind: 'merchant', vendorId: 'm-bne', proposalId: null,
        title: '绿篮亚洲杂货 · 2026-12 集采对账',
        eligible: true, lockReason: '',
        qty: 13, payPerUnit: 0, amountAgp: 0, grc: 200 + 180, displayGrc: 380,
        status: 'reconciling', orders: ['SO-2606', 'SO-2607'],
        prepay: null, confirmDeadline: null, cosignRequired: null,
        warning: '结算周期、单价、是否另有服务费，待定。此处 GRC 是信徒兑换消耗，不是已经确定的商家合同价。',
        note: '平台用金库 AGP 与商家统一集采结算。这一条方向已定，算法未定。'
      },
      {
        id: 'SET-MER-HCM-202612', kind: 'merchant', vendorId: 'm-hcm', proposalId: null,
        title: '西贡手作坊 · 2026-12 集采对账',
        eligible: true, lockReason: '',
        qty: 60, payPerUnit: 0, amountAgp: 0, grc: 1500,
        status: 'reconciling', orders: ['SO-2608', 'SO-2609'],
        prepay: null, confirmDeadline: null, cosignRequired: null,
        warning: '结算周期待定。1500 GRC 为演示汇总。',
        note: '商家可以标记「对账已阅」。这不是终局结算规则。'
      }
    ];

    const aftersales = [
      {
        id: 'AS-2601', orderId: 'SO-2601', type: 'exchange', status: 'done',
        applicant: '示例 · 陈恩慈', by: '示例 · 许姊妹',
        title: '书套花色与图片不符', qty: 1,
        note: '本地处理，不寄回产地。',
        resolution: '已用本堂现货更换。',
        resolvedBy: '示例 · 许姊妹',
        createdAt: '2026-12-06 13:10', resolvedAt: '2026-12-06 13:40'
      },
      {
        id: 'AS-2603', orderId: 'SO-2603', type: 'resend', status: 'open',
        applicant: '示例 · 陈恩慈', by: '示例 · 许姊妹',
        title: '秋季试箱 1 罐蜂蜜破损', qty: 1,
        note: '补发运费与责任归属待定。',
        resolution: '', resolvedBy: '',
        createdAt: '2026-12-05 18:40', resolvedAt: ''
      }
    ];

    return {
      version: VERSION,
      seq: 100,
      believer: { id: 'me', name: '示例 · 陈恩慈', parishId: 's-syd' },
      orders: orders,
      settlements: settlements,
      aftersales: aftersales,
      openQuestions: OPEN,
      activity: []
    };
  }

  const memory = { db: null };
  function storage() {
    try { if (typeof localStorage !== 'undefined') return localStorage; } catch (e) {}
    return null;
  }
  function load() {
    const st = storage();
    if (!st) {
      if (!memory.db) memory.db = seed();
      return memory.db;
    }
    try {
      const raw = st.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.version === VERSION && Array.isArray(d.orders)) return d;
      }
    } catch (e) {}
    const fresh = seed();
    save(fresh);
    return fresh;
  }
  function save(db) {
    const st = storage();
    if (!st) { memory.db = db; return; }
    try { st.setItem(KEY, JSON.stringify(db)); } catch (e) {}
  }
  function reset() {
    const fresh = seed();
    memory.db = fresh;
    save(fresh);
    return fresh;
  }

  function orderById(db, id) { return db.orders.find(function (o) { return o.id === id; }); }
  function settlementById(db, id) { return db.settlements.find(function (s) { return s.id === id; }); }
  function openAftersale(db, orderId) {
    return db.aftersales.find(function (a) { return a.orderId === orderId && a.status === 'open'; });
  }
  function casesOf(db, orderId) {
    return db.aftersales.filter(function (a) { return a.orderId === orderId; });
  }

  function canSee(order, actor) {
    if (!order || !actor) return false;
    if (actor.role === 'platform') return true;
    if (actor.role === 'origin' || actor.role === 'merchant') return order.vendorId === actor.partyId;
    if (actor.role === 'deacon' || actor.role === 'pastor') return order.destId === actor.partyId || order.witnessId === actor.partyId;
    if (actor.role === 'believer') return (order.lines || []).some(function (l) { return l.whoId === 'me'; });
    return false;
  }
  function visibleOrders(db, actor) {
    return db.orders.filter(function (o) { return canSee(o, actor); });
  }

  function namedPending(order) {
    return (order.lines || []).filter(function (l) { return l.lineStatus === 'await_pickup'; });
  }
  function allNamedPicked(order) {
    const lines = order.lines || [];
    if (!lines.length) return true;
    return lines.every(function (l) { return l.lineStatus === 'picked' || l.lineStatus === 'damaged' || l.lineStatus === 'verified'; });
  }

  function pushLog(order, actor, text) {
    order.logs = order.logs || [];
    order.logs.unshift({ at: now(), actor: actor.name, text: text });
  }
  function pushActivity(db, actor, text) {
    db.activity = db.activity || [];
    db.activity.unshift({ at: now(), actor: actor.name, text: text });
    db.activity = db.activity.slice(0, 40);
  }
  function fail(message) { return { ok: false, error: message }; }

  function vendorChoices(order) {
    return Object.keys(PARTIES).filter(function (id) {
      return PARTIES[id].type === order.vendorType && id !== order.vendorId;
    }).map(function (id) { return PARTIES[id]; });
  }

  function actionsFor(db, order, actor) {
    if (!order || !actor || !canSee(order, actor)) return [];
    const out = [];
    const push = function (id, label, needs, pending) {
      out.push({ id: id, label: label, needs: needs || null, pending: !!pending });
    };
    const vendor = (actor.role === 'origin' || actor.role === 'merchant') && actor.partyId === order.vendorId;
    const deacon = actor.role === 'deacon' && order.destId === actor.partyId;
    const platform = actor.role === 'platform';
    const believer = actor.role === 'believer' && (order.lines || []).some(function (l) { return l.whoId === 'me'; });
    const s = order.status;
    const open = openAftersale(db, order.id);

    if (platform && s === 'review') { push('approve', '审核通过'); push('return', '退回', 'note'); }
    if (platform && s === 'returned') push('resubmit', '重新提交审核');
    if (vendor && s === 'accept') { push('take', '接单'); push('decline', '婉拒', 'note'); }
    if (platform && s === 'rejected') push('transfer', '转单', 'vendor', true);
    if (vendor && s === 'prepare' && order.kind === 'origin') push('box', '确认分箱');
    if (vendor && s === 'prepare' && order.path === 'procure') push('ship', '填写运单并发货', 'tracking');
    if (vendor && s === 'prepare' && order.path === 'node') push('ready', '备好，开放核销');
    if (vendor && s === 'boxed') push('ship', '填写运单并发运', 'tracking');
    if (platform && s === 'shipped' && order.kind === 'origin') push('to_customs', '登记进入清关');
    if (deacon && s === 'shipped' && order.kind === 'merchant' && order.path === 'procure') push('arrive', '确认到货');
    if (platform && s === 'customs') { push('hold', '登记清关异常', 'note'); push('to_port', '标记到港'); }
    if (platform && s === 'customs_hold') { push('resume', '回到清关'); push('to_partial', '登记部分到货', 'partial'); }
    if (deacon && s === 'customs_hold') push('to_partial', '登记部分到货', 'partial');
    if (platform && s === 'port') push('notify', '通知牧区签收');
    if (deacon && (s === 'receive' || s === 'partial')) push('sign', '签收');
    if (deacon && (s === 'receive' || s === 'sunday' || s === 'partial')) push('damage', '登记破损', 'damage');
    if (deacon && s === 'sunday') push('redeem', '核销领取码', 'code');
    if (deacon && s === 'sunday' && allNamedPicked(order)) push('finish', '结束本堂分发');
    if (vendor && actor.role === 'merchant' && s === 'ready_verify') push('verify', '核销兑换码', 'code');
    const canAsk = believer || deacon || platform;
    if (canAsk && !open && ['shipped', 'customs', 'customs_hold', 'port', 'partial', 'receive', 'sunday', 'done', 'ready_verify'].indexOf(s) >= 0) {
      push('apply_as', '申请售后 / 退换', 'aftersale');
    }
    if (open && (platform || deacon || vendor)) push('resolve_as', '登记处理结果', 'resolve', true);
    return out;
  }

  function settlementActions(st, actor) {
    if (!st || !actor) return [];
    const out = [];
    const push = function (id, label, pending) { out.push({ id: id, label: label, needs: null, pending: !!pending }); };
    if (actor.role === 'platform' && st.eligible && st.status !== 'demo_settled' && st.status !== 'locked') {
      push('settle_demo', st.kind === 'merchant' ? '按演示结清' : '发起结汇（演示）', st.kind === 'merchant');
    }
    if ((actor.role === 'platform' || actor.role === 'pastor') && st.kind === 'origin') {
      push('cosign_note', '记下联署演示', true);
    }
    if (actor.role === 'merchant' && actor.partyId === st.vendorId && st.kind === 'merchant' && st.status !== 'demo_settled') {
      push('merchant_ack', '对账已阅', true);
    }
    return out;
  }

  function originProgress(order) {
    const steps = [
      { id: 'prepare', label: '产地备货' },
      { id: 'box', label: '分箱' },
      { id: 'customs', label: '清关' },
      { id: 'port', label: '到港' },
      { id: 'sign', label: '签收' },
      { id: 'sunday', label: '主日领取' }
    ];
    const rank = {
      await_full: -1, review: -1, returned: -1, accept: -1, rejected: -1,
      prepare: 0, boxed: 1, shipped: 2, customs: 2, customs_hold: 2,
      port: 3, partial: 3, receive: 4, sunday: 5, done: 6
    };
    const hints = {
      await_full: '未满额，产地尚未整箱',
      review: '待平台审核，尚未开始备货',
      returned: '平台已退回',
      accept: '待产地接单',
      rejected: '产地已婉拒。转单规则待定',
      shipped: '已发运，即将清关',
      customs_hold: '清关异常',
      partial: '部分到货'
    };
    return { steps: steps, cur: rank[order.status] == null ? -1 : rank[order.status], hint: hints[order.status] || '' };
  }

  function merchantProgress(order) {
    if (order.path === 'node') {
      const steps = [
        { id: 'accept', label: '商家接单' },
        { id: 'prepare', label: '商家备货' },
        { id: 'verify', label: '待核销' },
        { id: 'done', label: '已核销' }
      ];
      const rank = { review: -1, accept: 0, prepare: 1, ready_verify: 2, done: 4 };
      const hint = order.status === 'review' ? '待平台审核' : order.status === 'accept' ? '待商家接单' : '';
      return { steps: steps, cur: rank[order.status] == null ? -1 : rank[order.status], hint: hint, pending: true };
    }
    const steps = [
      { id: 'accept', label: '商家接单' },
      { id: 'prepare', label: '商家备货' },
      { id: 'ship', label: '发往牧区' },
      { id: 'arrive', label: '到货' },
      { id: 'pick', label: '领取' }
    ];
    const rank = { review: -1, returned: -1, accept: 0, rejected: -1, prepare: 1, shipped: 2, receive: 3, partial: 3, sunday: 4, done: 5 };
    const hints = { review: '待平台审核', accept: '待商家接单', rejected: '商家已婉拒。转单规则待定' };
    return { steps: steps, cur: rank[order.status] == null ? -1 : rank[order.status], hint: hints[order.status] || '', pending: true };
  }

  function lineLabel(st) {
    return {
      await_full: '等待满额',
      in_fulfillment: '履约中',
      in_transit: '在途',
      await_pickup: '待主日领取',
      picked: '已领取',
      damaged: '破损待处理',
      await_verify: '待核销',
      verified: '已核销'
    }[st] || st;
  }

  function apply(db, actor, action, payload) {
    payload = payload || {};
    if (!actor) return fail('缺少操作身份');
    if (action === 'settle_demo' || action === 'cosign_note' || action === 'merchant_ack') {
      const st = settlementById(db, payload.settlementId);
      if (!st) return fail('找不到结算单');
      const allowed = settlementActions(st, actor).some(function (a) { return a.id === action; });
      if (!allowed) return fail('当前身份不能做这一步');
      if (action === 'settle_demo') {
        if (!st.eligible) return fail(st.lockReason || '现在不能结汇');
        st.status = 'demo_settled';
        st.settledAt = now();
        st.settledBy = actor.name;
        pushActivity(db, actor, st.id + ' 已做演示结汇 / 结清。法币通道仍待定。');
      } else if (action === 'cosign_note') {
        st.cosignNote = { at: now(), by: actor.name, text: '已记下一次联署演示。结汇是否需要长执联署仍为待定，本次不作为结汇条件。' };
        pushActivity(db, actor, st.id + ' 记下联署演示（待定，不阻断）。');
      } else if (action === 'merchant_ack') {
        st.merchantRead = { at: now(), by: actor.name };
        pushActivity(db, actor, st.id + ' 商家已阅对账单。结算周期仍待定。');
      }
      return { ok: true, db: db };
    }

    const order = orderById(db, payload.orderId);
    if (!order) return fail('找不到供货单');
    const allowed = actionsFor(db, order, actor).some(function (a) { return a.id === action; });
    if (!allowed) return fail('当前身份不能做这一步，或状态已经变了');

    if (action === 'approve') {
      order.status = 'accept';
      pushLog(order, actor, '审核通过，等待供货方接单。');
    } else if (action === 'return') {
      order.status = 'returned';
      pushLog(order, actor, '退回。' + (payload.note || ''));
    } else if (action === 'resubmit') {
      order.status = 'review';
      pushLog(order, actor, '重新提交审核。');
    } else if (action === 'take') {
      order.status = 'prepare';
      (order.lines || []).forEach(function (l) { if (l.lineStatus === 'in_fulfillment' || l.lineStatus === 'await_full') l.lineStatus = 'in_fulfillment'; });
      pushLog(order, actor, '已接单，开始备货。确认时限待定。');
    } else if (action === 'decline') {
      order.status = 'rejected';
      pushLog(order, actor, '婉拒。' + (payload.note || '转单规则待定。'));
    } else if (action === 'transfer') {
      const next = party(payload.vendorId);
      if (!next || next.type !== order.vendorType) return fail('请选择同一类型的供货方');
      const prev = partyName(order.vendorId);
      order.vendorId = next.id;
      order.status = 'accept';
      pushLog(order, actor, '转单：' + prev + ' → ' + next.name + '。转单规则待定，此处只作演示。');
    } else if (action === 'box') {
      const n = order.boxCount || 1;
      order.boxes = [];
      for (let i = 0; i < n; i++) order.boxes.push({ id: order.id + '-B' + (i + 1), kg: order.kgPerBox || 18, status: 'packed' });
      order.boxCount = order.boxes.length;
      order.status = 'boxed';
      pushLog(order, actor, '已分成 ' + order.boxes.length + ' 箱。');
    } else if (action === 'ship') {
      const tracking = String(payload.tracking || '').trim() || ('DEMO' + Math.floor(10000000 + Math.random() * 89999999));
      const courier = payload.courier || 'DHL';
      order.tracking = tracking;
      order.courier = courier;
      (order.boxes || []).forEach(function (b) { b.tracking = tracking; b.courier = courier; b.status = 'shipped'; });
      order.status = 'shipped';
      (order.lines || []).forEach(function (l) {
        if (l.lineStatus === 'in_fulfillment') l.lineStatus = order.kind === 'merchant' ? 'in_transit' : 'in_fulfillment';
      });
      pushLog(order, actor, '已发运。' + courier + ' ' + tracking + '。快递接口尚未对接。');
    } else if (action === 'ready') {
      order.status = 'ready_verify';
      (order.lines || []).forEach(function (l) { if (l.lineStatus !== 'verified') l.lineStatus = 'await_verify'; });
      pushLog(order, actor, '货已备好，可以核销。领取地点规则仍待定。');
    } else if (action === 'to_customs') {
      order.status = 'customs';
      order.customs = order.customs || { needed: true, exception: '' };
      (order.boxes || []).forEach(function (b) { b.status = 'customs'; });
      pushLog(order, actor, '登记进入清关。');
    } else if (action === 'hold') {
      order.status = 'customs_hold';
      order.customs = order.customs || {};
      order.customs.exception = payload.note || '清关异常（演示）。单证由谁补交，待定。';
      (order.boxes || []).forEach(function (b, i) { b.status = i === 0 ? 'held' : 'customs'; });
      pushLog(order, actor, '登记清关异常：' + order.customs.exception);
    } else if (action === 'resume') {
      order.status = 'customs';
      pushLog(order, actor, '异常处理回到清关。责任划分仍待定。');
    } else if (action === 'to_port') {
      order.status = 'port';
      (order.boxes || []).forEach(function (b) { b.status = 'port'; });
      pushLog(order, actor, '标记已到港。');
    } else if (action === 'to_partial') {
      const total = (order.boxes && order.boxes.length) || order.boxCount || 1;
      let arrived = parseInt(payload.arrived, 10);
      if (!arrived || arrived < 1 || arrived >= total) arrived = Math.max(1, total - 1);
      order.partial = { arrived: arrived, total: total, note: payload.note || '未到部分仍在异常中。如何领取、如何结汇，待定。' };
      order.status = 'partial';
      pushLog(order, actor, '登记部分到货 ' + arrived + ' / ' + total + ' 箱。' + order.partial.note);
    } else if (action === 'notify') {
      order.status = 'receive';
      pushLog(order, actor, '已通知认领牧区签收。');
    } else if (action === 'arrive') {
      order.status = 'receive';
      (order.lines || []).forEach(function (l) { if (l.lineStatus === 'in_transit') l.lineStatus = 'in_fulfillment'; });
      pushLog(order, actor, '牧区确认货已到。送达规则仍待定，本步按「发往认领牧区」演示。');
    } else if (action === 'sign') {
      (order.lines || []).forEach(function (l) {
        if (l.lineStatus === 'in_fulfillment' || l.lineStatus === 'in_transit') l.lineStatus = 'await_pickup';
      });
      (order.boxes || []).forEach(function (b) { if (b.status !== 'held') b.status = 'received'; });
      order.status = 'sunday';
      const extra = order.partial ? '当前是部分到货，未到部分的领取与结汇待定。' : '未登记新的破损。';
      pushLog(order, actor, '已签收，进入主日领取。' + extra);
    } else if (action === 'damage') {
      const qty = Math.max(1, parseInt(payload.qty, 10) || 1);
      const note = payload.note || '登记破损。补发运费与责任归属待定。';
      order.damage = { qty: qty, note: note, at: now() };
      if (payload.lineId) {
        const ln = (order.lines || []).find(function (l) { return l.id === payload.lineId; });
        if (ln) ln.lineStatus = 'damaged';
      }
      if (!openAftersale(db, order.id)) {
        db.seq += 1;
        db.aftersales.unshift({
          id: 'AS-' + db.seq,
          orderId: order.id,
          type: 'resend',
          status: 'open',
          applicant: (order.lines[0] && order.lines[0].who) || actor.name,
          by: actor.name,
          title: note,
          qty: qty,
          note: '补发运费与责任归属待定。',
          resolution: '',
          resolvedBy: '',
          createdAt: now(),
          resolvedAt: ''
        });
      }
      pushLog(order, actor, '登记破损 ' + qty + '。' + note);
    } else if (action === 'redeem') {
      const code = String(payload.code || '').trim().toUpperCase();
      const ln = (order.lines || []).find(function (l) { return String(l.code).toUpperCase() === code; });
      if (!ln) return fail('领取码对不上这张供货单');
      if (ln.lineStatus === 'picked') return fail('这张领取码已经核销过');
      if (ln.lineStatus === 'damaged') return fail('这件货已登记破损，请走售后');
      if (ln.lineStatus !== 'await_pickup') return fail('这件货还不能领取');
      ln.lineStatus = 'picked';
      ln.pickedAt = now();
      pushLog(order, actor, '核销领取码 ' + ln.code + '（' + ln.who + '）。');
    } else if (action === 'finish') {
      if (!allNamedPicked(order)) return fail('还有已具名的会友未领取');
      order.status = 'done';
      pushLog(order, actor, '本堂分发结束。');
    } else if (action === 'verify') {
      const code = String(payload.code || '').trim().toUpperCase();
      const ln = (order.lines || []).find(function (l) { return String(l.code).toUpperCase() === code; });
      if (!ln) return fail('兑换码对不上这张供货单');
      if (ln.lineStatus === 'verified') return fail('已经核销过');
      if (ln.lineStatus !== 'await_verify') return fail('这张码现在不能核销');
      ln.lineStatus = 'verified';
      ln.pickedAt = now();
      const left = (order.lines || []).some(function (l) { return l.lineStatus === 'await_verify'; });
      if (!left) order.status = 'done';
      pushLog(order, actor, '核销兑换码 ' + ln.code + '（' + ln.who + '）。教会见证方式仍待定，信徒端先显示已核销。');
    } else if (action === 'apply_as') {
      if (openAftersale(db, order.id)) return fail('这张供货单已有处理中的售后');
      const type = AS_TYPE[payload.type] ? payload.type : 'exchange';
      db.seq += 1;
      const rec = {
        id: 'AS-' + db.seq,
        orderId: order.id,
        type: type,
        status: 'open',
        applicant: actor.role === 'believer' ? actor.name : (payload.applicant || actor.name),
        by: actor.name,
        title: payload.note || AS_TYPE[type],
        qty: Math.max(1, parseInt(payload.qty, 10) || 1),
        note: '终裁规则待定。补发运费待定。',
        resolution: '',
        resolvedBy: '',
        createdAt: now(),
        resolvedAt: ''
      };
      db.aftersales.unshift(rec);
      pushLog(order, actor, '提交售后 ' + rec.id + ' · ' + AS_TYPE[type] + '。' + (payload.note || ''));
    } else if (action === 'resolve_as') {
      const rec = openAftersale(db, order.id);
      if (!rec) return fail('没有处理中的售后');
      rec.status = 'done';
      rec.resolution = payload.note || '已登记处理结果（演示）。终裁规则待定。';
      rec.resolvedBy = actor.name;
      rec.resolvedAt = now();
      pushLog(order, actor, rec.id + ' 登记处理结果：' + rec.resolution);
    } else {
      return fail('未知操作');
    }
    pushActivity(db, actor, order.id + ' → ' + statusLabel(order));
    return { ok: true, db: db, order: order };
  }

  function asset(key, scope) {
    const shared = {
      coffee: 'node-coffee-batch.webp',
      weave: 'node-weave.webp',
      honey: 'node-honey.webp',
      boxes: 'node-boxes.webp',
      sunday: 'node-sunday.webp'
    };
    const gen = { pack: 'supply-pack.jpg', damage: 'supply-damage.jpg', merchant: 'supply-merchant.jpg' };
    if (gen[key]) {
      if (scope === 'app') return '../shared/img/' + gen[key];
      return '../shared/img/' + gen[key];
    }
    const file = shared[key] || 'node-boxes.webp';
    if (scope === 'app') return 'img/' + file;
    return '../app/img/' + file;
  }

  const API = {
    KEY: KEY,
    VERSION: VERSION,
    VERSE: VERSE,
    VERSE_REF: VERSE_REF,
    COMPLIANCE: COMPLIANCE,
    PARTIES: PARTIES,
    STATUS: STATUS,
    AS_TYPE: AS_TYPE,
    AS_STATUS: AS_STATUS,
    OPEN: OPEN,
    seed: seed,
    load: load,
    save: save,
    reset: reset,
    clone: clone,
    party: party,
    partyName: partyName,
    esc: esc,
    num: num,
    agp: agp,
    now: now,
    vendorTypeLabel: vendorTypeLabel,
    statusLabel: statusLabel,
    tone: tone,
    lineLabel: lineLabel,
    orderById: orderById,
    settlementById: settlementById,
    openAftersale: openAftersale,
    casesOf: casesOf,
    canSee: canSee,
    visibleOrders: visibleOrders,
    actionsFor: actionsFor,
    settlementActions: settlementActions,
    vendorChoices: vendorChoices,
    originProgress: originProgress,
    merchantProgress: merchantProgress,
    apply: apply,
    asset: asset,
    namedPending: namedPending
  };
  root.SAG_SUPPLY = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
