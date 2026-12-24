/* =====================================================================
   圣爱工坊 · 牧区节点协作（认领共助 × 线下牧区分发）共享数据与逻辑
   手机 App（/app/ v10）与牧区后台（/admin/ v5）共用，同源 localStorage 键 sag_nodes_v3（v9 / v4 用 sag_nodes_v2，互不影响）。
   v10 / v5（t35u / t36u，Eddie 的《恩典币公示公用账本》方案）：
     · 三种单位：圣爱币 AGP（1:1 锚定 USD/USDT，演示，未上链，用于奉献、认领、物流、产地结汇、牧养津贴与结算）；
       恩典金 GRC（每次 AGP 奉献 / 认领 100% 返还，哥林多后书 9:6–11；只在教会恩典角兑换实物，约 10 GRC ≈ 1 AGP 实物，不可提现、不可转让）；
       圣爱果（每次奉献 / 认领的 10%，十一奉献果子；另有每日灵粮打卡的少量圣爱果）。
     · 认领：销货价 = 产地价 + 国际物流与清关分摊（认领牧区承担）。例：西原咖啡 10 + 3 = 13 AGP；
       信徒付 13 AGP → 3 AGP 入国际物流专项池、10 AGP 入圣约主金库（其中结汇产地合作社货款，余下为主金库净留存）→ 信徒得 13 GRC + 1.3 圣爱果。
     · 主金库净留存（扣除硬性产地货款与国际运费后）按五项公示科目列支：同工薪资池 35% · 宣教与纯爱救助预备池 25% ·
       平台技术与圣约基建运维 20% · 线下牧区活动与恩典角补贴 15% · 普世宣教拓荒机动基金 5%（后台可调，合计必须 100%）。
     · 主任牧师「全职/带职牧养津贴（同工生活供应）」双轨：基础牧养保障 = 本牧区净留存 × 10%（≥30 人正常聚会与灵粮打卡）；
       堂会流通牧养津贴 = 本牧区认领与专项奉献净留存 × 15%；其余 10% 为助理牧师与宣教士拓荒津贴。
     · 恩典角三种结算：A 产地合作物品（并入下一批整箱）· B 牧区自备日常物资（默认，GRC 核销记入牧区 AGP 物资核销额度，按月 / 季结算）·
       C 外部合作商家货源（平台以金库 AGP 直接结算商家，教会只见证与分发；模式待讨论）。
   全部为示例数据：同工机构 / 产地节点「演示，尚未签约」；演示，未上链；实际法币结算与合规方案待定。
   ===================================================================== */
const NODE_KEY='sag_nodes_v6';
const ND_VERSION=6;
const ND_RATE={grace:1,fruit:0.1,grcPerAgp:10};   // GRC = AGP × 100%；圣爱果 = AGP × 10%；恩典角约 10 GRC ≈ 1 AGP 实物（t35u）
const ND_VERSE={zh:'「捐得乐意的人是神所喜爱的……使你们凡事富足，可以多多施舍。」',zh_TW:'「捐得樂意的人是神所喜愛的……使你們凡事富足，可以多多施捨。」',en:'"God loves a cheerful giver… you will be enriched in every way so that you can be generous on every occasion."',vi:'"Đức Chúa Trời yêu kẻ dâng của cách vui lòng… anh em được giàu có mọi đường để làm mọi việc rộng rãi."',ko:'"하나님은 즐겨 내는 자를 사랑하시느니라… 너희가 모든 일에 넉넉하여 너그럽게 연보를 함은"',ja:'「神は喜んで与える人を愛してくださいます……あなたがたはすべてにおいて富む者とされて、惜しみなく与えることができます。」',th:'"พระเจ้าทรงรักผู้ที่ให้ด้วยใจยินดี… ท่านจะมั่งมีในทุกสิ่ง เพื่อจะได้ใจกว้างในทุกโอกาส"'};
const ND_VERSE_REF={zh:'哥林多后书 9:6–11',zh_TW:'哥林多後書 9:6–11',en:'2 Corinthians 9:6–11',vi:'2 Cô-rinh-tô 9:6–11',ko:'고린도후서 9:6–11',ja:'コリント人への第二の手紙 9:6–11',th:'2 โครินธ์ 9:6–11'};
const ndUsd=n=>{const v=Math.round((+n||0)*100)/100;return v.toLocaleString('en-US',{maximumFractionDigits:2})+' AGP'};   // v10：金额单位统一为圣爱币 AGP（1:1 锚定 USD/USDT，演示）
const ndAgp=ndUsd;
const ndGrcAgp=g=>Math.round((+g||0)/ND_RATE.grcPerAgp*100)/100;
const ndGrace=usd=>Math.round((+usd||0)*ND_RATE.grace*100)/100;
const ndFruit=usd=>Math.round((+usd||0)*ND_RATE.fruit*100)/100;
const ndNum=n=>(Math.round((+n||0)*100)/100).toLocaleString('en-US');
const NODE_SEED={
  nodes:[
    {id:'o-bmt',type:'origin',parishId:'p4',name:'邦美蜀西原教会',full:'示例 · 邦美蜀西原教会 · 产地牧区节点',city:'邦美蜀',country:'越南',lon:108.05,lat:12.67,
      lead:'示例牧者 阮文恩',leadRole:'主任牧师 · 兼牧区管理员',addr:'Buôn Ma Thuột, Đắk Lắk（示例）',signed:false,certified:true},
    {id:'o-dalat',type:'origin',parishId:null,name:'郎边 K\'Ho 织布姊妹小组',full:'示例 · 大叻郎边 K\'Ho 织布姊妹小组 · 产地牧区节点',city:'大叻',country:'越南',lon:108.44,lat:11.94,
      lead:'示例 · H\'Liên 姊妹',leadRole:'牧区管理员',addr:'Lạc Dương, Lâm Đồng（示例）',signed:false,certified:true},
    {id:'s-syd',type:'steward',parishId:'p1',name:'悉尼恩典堂',full:'示例 · 悉尼恩典堂 · 认领与恩典兑换点',city:'悉尼',country:'澳大利亚',lon:151.21,lat:-33.87,
      lead:'示例 · 许姊妹',leadRole:'牧区执事（组长兼任）',addr:'12 Mary St, Sydney NSW（示例）',hours:'主日 12:00–13:30 · 交谊厅',corner:true,certified:true},
    {id:'s-tor',type:'steward',parishId:'p2',name:'多伦多恩典华人团契',full:'示例 · 多伦多恩典华人团契 · 认领与恩典兑换点',city:'多伦多',country:'加拿大',lon:-79.38,lat:43.65,
      lead:'示例 · 何姊妹',leadRole:'牧区执事',addr:'88 Dundas St E, Toronto（示例）',hours:'主日 13:00–14:00 · 副堂',corner:true,certified:true},
    {id:'s-la',type:'steward',parishId:null,name:'洛杉矶恩约华人教会',full:'示例 · 洛杉矶恩约华人教会 · 认领与恩典兑换点',city:'洛杉矶',country:'美国',lon:-118.24,lat:34.05,
      lead:'示例 · 郑弟兄',leadRole:'牧区执事',addr:'Alhambra, CA（示例）',hours:'主日 12:30–13:30 · 交谊厅',corner:true,certified:true},
    {id:'s-sgp',type:'steward',parishId:'p3',name:'新加坡河畔福音堂',full:'示例 · 新加坡河畔福音堂 · 认领与恩典兑换点',city:'新加坡',country:'新加坡',lon:103.83,lat:1.29,
      lead:'示例 · 黄姊妹',leadRole:'牧区执事',addr:'River Valley Rd, Singapore（示例）',hours:'主日 11:30–12:30 · 一楼',corner:false,certified:true},
    {id:'m-bne',type:'merchant',parishId:null,name:'绿篮亚洲杂货',full:'示例商家 · 绿篮亚洲杂货 · 商家分发节点（演示，模式待周三讨论）',city:'布里斯班',country:'澳大利亚',lon:153.03,lat:-27.47,
      lead:'示例商家 · 吴老板',leadRole:'商家 · 分发节点',addr:'Sunnybank, Brisbane QLD（示例）',hours:'每日 10:00–19:00 · 凭恩典金兑换码取货',certified:true,merchant:true},
    {id:'m-hcm',type:'merchant',parishId:null,name:'西贡手作坊',full:'示例商家 · 西贡手作坊 · 商家分发节点（演示，模式待周三讨论）',city:'胡志明市',country:'越南',lon:106.70,lat:10.78,
      lead:'示例商家 · Lan 姊妹',leadRole:'商家 · 分发节点',addr:'Quận 1, TP.HCM（示例）',hours:'每日 09:00–20:00 · 凭恩典金兑换码取货',certified:true,merchant:true},
    {id:'s-mel',type:'steward',parishId:'p6',name:'墨尔本姊妹祷告牧区',full:'示例 · 墨尔本姊妹祷告牧区 · 兑换点（认证中）',city:'墨尔本',country:'澳大利亚',lon:144.96,lat:-37.81,
      lead:'示例 · 周姊妹',leadRole:'执事申请中',addr:'200 Collins St, Melbourne（示例）',hours:'认证通过后开放',corner:false,certified:false},
  ],
  proposals:[
    {id:'np1',festival:'圣诞爱宴伴手礼专批',festImg:'xmas-giftbox',origin:'o-bmt',title:'2026 春季西原埃德族教会精品咖啡',en:'Spring 2026 Ê Đê Church Highland Coffee',img:'node-coffee-batch',
      eyebrow:'CERTIFIED CHURCH CO-OP',coop:'西原邦美蜀咖啡合作社',coopEn:'Buôn Ma Thuột Highland Coffee Co-op',
      story:'由邦美蜀西原教会 23 户埃德族（Ê Đê）信徒家庭组成，海拔 500–800 米火山红土种植阿拉比卡与罗布斯塔。整批认领后由合作社一次烘焙、分装、整箱发出。',
      members:86,unit:'包',unitFull:'包（250g 烘焙豆）',total:800,weight:'200 kg',perUnit:13,target:10400,pay:6,
      chain:[['origin',10],['freight',3]],
      purpose:'春季有机咖啡肥采购 · 两名神学生学费',use:[['有机咖啡肥',2000],['两名神学生学费',2000],['烘焙与包装',800]],
      deadline:'2027-01-10',status:'claiming',boxPlan:'满额后约 8 箱 × 25 kg，按认领节点分箱',cert:'牧区认证 · 示例：阮文恩 牧师',audit:'财务审计 2026Q3'},
    {id:'np2',origin:'o-dalat',title:'郎边 K\'Ho 族手织圣经书套',en:'K\'Ho Handwoven Bible Covers',img:'node-weave',
      eyebrow:'CERTIFIED CHURCH CO-OP',coop:'郎边 K\'Ho 织布姊妹小组',coopEn:'Langbiang K\'Ho Weavers',
      story:'K\'Ho 族姊妹用传统背带织机手织锦缎，再缝成圣经书套。每一件花纹都不同。',
      members:31,unit:'件',unitFull:'件（标准本圣经书套）',total:300,weight:'约 75 kg',perUnit:40,target:12000,pay:18,
      chain:[['origin',30],['freight',10]],
      purpose:'织布姊妹冬季收入 · 主日学教材',use:[['织布姊妹工钱',3600],['主日学教材',1200],['材料与缝制',600]],
      deadline:'2026-11-20',status:'shipped',boxPlan:'已分 8 箱发往 3 个节点',cert:'牧区认证 · 示例：H\'Liên 姊妹',audit:'财务审计 2026Q3'},
    {id:'np3',origin:'o-bmt',title:'西原高地咖啡花季野生蜂蜜',en:'Highland Coffee-Blossom Honey',img:'node-honey',
      eyebrow:'CERTIFIED CHURCH CO-OP',coop:'西原邦美蜀咖啡合作社',coopEn:'Buôn Ma Thuột Highland Coffee Co-op',
      story:'咖啡花开的三周里，教会养蜂家庭采下的野生蜂蜜。玻璃罐装，需整箱防震运输。',
      members:12,unit:'罐',unitFull:'罐（500g）',total:400,weight:'约 260 kg（含罐）',perUnit:15,target:6000,pay:7.2,
      chain:[['origin',12],['freight',3]],
      purpose:'养蜂家庭收入 · 教会屋顶修缮',use:[['养蜂家庭收购',1680],['教会屋顶修缮',800],['防震包装',400]],
      deadline:'2027-02-15',status:'claiming',boxPlan:'满额后约 12 箱（防震）',cert:'牧区认证 · 示例：阮文恩 牧师',audit:'财务审计 2026Q3'},
  ],
  claims:[
    {id:'cl1',prop:'np1',node:'s-syd',qty:200,status:'approved',by:'示例 · 许姊妹（牧区执事）',date:'2026-11-28',courier:'dhl'},
    {id:'cl2',prop:'np1',node:'s-tor',qty:160,status:'approved',by:'示例 · 何姊妹（牧区执事）',date:'2026-11-30',courier:'ups'},
    {id:'cl3',prop:'np1',node:'s-la',qty:100,status:'approved',by:'示例 · 郑弟兄（牧区执事）',date:'2026-12-02',courier:'fedex'},
    {id:'cl4',prop:'np1',node:'s-sgp',qty:60,status:'approved',by:'示例牧者 王以琳（主任牧师）',date:'2026-12-04',courier:'dhl'},
    {id:'cl5',prop:'np2',node:'s-syd',qty:120,status:'received',by:'示例 · 许姊妹（牧区执事）',date:'2026-10-21',courier:'dhl'},
    {id:'cl6',prop:'np2',node:'s-tor',qty:100,status:'received',by:'示例 · 何姊妹（牧区执事）',date:'2026-10-25',courier:'ups'},
    {id:'cl7',prop:'np2',node:'s-sgp',qty:80,status:'shipped',by:'示例 · 黄姊妹（牧区执事）',date:'2026-11-02',courier:'dhl'},
    {id:'cl8',prop:'np3',node:'s-syd',qty:80,status:'approved',by:'示例 · 许姊妹（牧区执事）',date:'2026-12-03',courier:'dhl'},
    {id:'cl9',prop:'np3',node:'s-la',qty:40,status:'pending',by:'示例 · 郑弟兄（牧区执事）',date:'2026-12-06',courier:'fedex'},
  ],
  joins:[
    {id:'j1',prop:'np1',node:'s-syd',who:'me',name:'示例 · 陈恩慈',qty:4,status:'paid',code:'NODE-SYD-0418',date:'2026-12-01'},
    {id:'j2',prop:'np1',node:'s-syd',who:'lin',name:'示例 · 林弟兄',qty:6,status:'paid',code:'NODE-SYD-0422',date:'2026-12-01'},
    {id:'j3',prop:'np1',node:'s-syd',who:'xu',name:'示例 · 许姊妹',qty:10,status:'paid',code:'NODE-SYD-0431',date:'2026-12-02'},
    {id:'j4',prop:'np1',node:'s-syd',who:'wa',name:'示例 · 王阿姨',qty:2,status:'paid',code:'NODE-SYD-0440',date:'2026-12-03'},
    {id:'j5',prop:'np2',node:'s-syd',who:'me',name:'示例 · 陈恩慈',qty:2,status:'paid',code:'NODE-SYD-0307',date:'2026-10-22'},
    {id:'j6',prop:'np2',node:'s-syd',who:'lin',name:'示例 · 林弟兄',qty:1,status:'picked',code:'NODE-SYD-0311',date:'2026-10-22',pickedAt:'2026-12-06 12:14'},
    {id:'j7',prop:'np2',node:'s-syd',who:'zhou',name:'示例 · 周姊妹',qty:3,status:'paid',code:'NODE-SYD-0315',date:'2026-10-23'},
    {id:'j8',prop:'np2',node:'s-syd',who:'wa',name:'示例 · 王阿姨',qty:1,status:'paid',code:'NODE-SYD-0319',date:'2026-10-24'},
    {id:'j9',prop:'np2',node:'s-syd',who:'ethan',name:'示例 · Ethan 刘',qty:1,status:'picked',code:'NODE-SYD-0322',date:'2026-10-24',pickedAt:'2026-12-06 12:20'},
    {id:'j10',prop:'np2',node:'s-syd',who:'xu',name:'示例 · 许姊妹',qty:2,status:'picked',code:'NODE-SYD-0326',date:'2026-10-25',pickedAt:'2026-12-06 12:02'},
    {id:'j11',prop:'np3',node:'s-syd',who:'zhou',name:'示例 · 周姊妹',qty:2,status:'paid',code:'NODE-SYD-0450',date:'2026-12-04'},
  ],
  boxes:[
    {id:'bx1',prop:'np2',node:'s-syd',n:3,kg:54,courier:'dhl',tracking:'DHL4820117735',status:'received',eta:'2026-12-03',log:['11/24 产地整箱打包 3 箱','11/25 DHL 上门揽收（邦美蜀 → 胡志明市）','11/28 清关完成','12/03 许姊妹签收（悉尼恩典堂）']},
    {id:'bx2',prop:'np2',node:'s-tor',n:3,kg:45,courier:'ups',tracking:'1Z88E14A0391',status:'received',eta:'2026-12-04',log:['11/24 产地整箱打包 3 箱','11/26 UPS 上门揽收','12/04 何姊妹签收（多伦多）']},
    {id:'bx3',prop:'np2',node:'s-sgp',n:2,kg:36,courier:'dhl',tracking:'DHL4820117902',status:'transit',eta:'2026-12-09',log:['11/24 产地整箱打包 2 箱','11/27 DHL 上门揽收','12/02 新加坡清关中']},
  ],
  /* 恩典角：三类来源（src）—— origin 产地合作物品（认领改兑换，无需备货）· daily 牧区日常物资（默认，牧区与平台结算）· merchant 商家供货（已与平台结算，教会只分发；演示，模式待周三讨论） */
  corner:{
    's-syd':{items:[
      {id:'co1',src:'origin',prop:'np1',name:'西原精品咖啡 · 250g 包',grace:100,img:'node-coffee-batch'},
      {id:'co2',src:'origin',prop:'np2',name:'K\'Ho 手织圣经书套',grace:400,img:'node-weave'},
      {id:'co3',src:'origin',prop:'np3',name:'咖啡花季野生蜂蜜 · 500g',grace:150,img:'node-honey'},
      {id:'cd1',src:'daily',name:'大米 · 5kg',grace:120,stock:40,img:'node-staples'},
      {id:'cd2',src:'daily',name:'食用油 · 1L',grace:60,stock:36,img:'node-staples'},
      {id:'cd3',src:'daily',name:'食盐 · 500g',grace:10,stock:60,img:'node-staples'},
      {id:'cd4',src:'daily',name:'挂面 · 1kg',grace:30,stock:50,img:'node-staples'},
      {id:'cd5',src:'daily',name:'白糖 · 1kg',grace:20,stock:0,img:'node-staples'},
      {id:'cm1',src:'merchant',mer:'m-bne',name:'橄榄木小十字架',grace:200,stock:18,img:'node-corner'},
      {id:'cm2',src:'merchant',mer:'m-bne',name:'蜂蜡香薰蜡烛',grace:180,stock:12,img:'node-corner'},
      {id:'cm3',src:'merchant',mer:'m-hcm',name:'灵修笔记本（亚麻封面）',grace:150,stock:25,img:'node-merchant'},
      {id:'cm4',src:'merchant',mer:'m-hcm',name:'亚洲公平贸易茶 · 100g',grace:90,stock:30,img:'node-merchant'}],
     log:[
      {time:'2026-12-06 12:31',who:'示例 · 周姊妹',item:'食用油 · 1L',qty:2,grace:120,by:'示例 · 许姊妹',src:'daily'},
      {time:'2026-12-06 12:26',who:'示例 · Ethan 刘',item:'橄榄木小十字架',qty:1,grace:200,by:'示例 · 许姊妹',src:'merchant'},
      {time:'2026-11-29 12:40',who:'示例 · 林弟兄',item:'大米 · 5kg',qty:1,grace:120,by:'示例 · 许姊妹',src:'daily'}]},
    's-tor':{items:[
      {id:'to1',src:'origin',prop:'np1',name:'西原精品咖啡 · 250g 包',grace:100,img:'node-coffee-batch'},
      {id:'to2',src:'origin',prop:'np2',name:'K\'Ho 手织圣经书套',grace:400,img:'node-weave'},
      {id:'td1',src:'daily',name:'大米 · 5kg',grace:120,stock:30,img:'node-staples'},
      {id:'td2',src:'daily',name:'食盐 · 500g',grace:10,stock:40,img:'node-staples'}],log:[]},
    's-la':{items:[
      {id:'lo1',src:'origin',prop:'np1',name:'西原精品咖啡 · 250g 包',grace:100,img:'node-coffee-batch'},
      {id:'ld1',src:'daily',name:'食用油 · 1L',grace:60,stock:20,img:'node-staples'}],log:[]},
  },
  /* 产地合作物品的兑换登记（无需提前备货：到货后随整箱分发） */
  redeems:[
    {id:'rd1',node:'s-syd',src:'origin',prop:'np1',item:'西原精品咖啡 · 250g 包',qty:3,grace:300,who:'示例 · 林弟兄',status:'registered',date:'2026-12-07'},
    {id:'rd2',node:'s-syd',src:'origin',prop:'np2',item:'K\'Ho 手织圣经书套',qty:1,grace:400,who:'示例 · 周姊妹',status:'registered',date:'2026-12-08'},
    {id:'rd3',node:'s-syd',src:'daily',itemId:'cd1',item:'大米 · 5kg',qty:1,grace:120,who:'示例 · 王阿姨',status:'ready',code:'GRACE-SYD-0611',date:'2026-12-08'},
    {id:'rd4',node:'s-syd',src:'merchant',itemId:'cm1',item:'橄榄木小十字架',qty:1,grace:200,who:'示例 · 周姊妹',status:'ready',code:'GRACE-SYD-0612',date:'2026-12-08'},
    /* v6：探访关怀转赠（信徒用 GRC 兑换后转给堂会探访名单，由执事送达） */
    {id:'rd5',node:'s-syd',src:'daily',itemId:'cd1',item:'大米 · 5kg',qty:1,grace:120,who:'示例 · 林弟兄',status:'ready',code:'VISIT-SYD-0701',date:'2026-12-09',visit:{cat:'elder',bless:'愿主医治你，平安常在。',status:'pending'}},
    {id:'rd6',node:'s-syd',src:'daily',itemId:'cd2',item:'食用油 · 1L',qty:2,grace:120,who:'示例 · 王阿姨',status:'done',code:'VISIT-SYD-0698',date:'2026-12-06',visit:{cat:'mom',bless:'恭喜得着产业，愿主赐母子平安。',status:'delivered',by:'示例 · 许姊妹（牧区执事）',at:'2026-12-08 15:20'}},
  ],
  returns:[
    {id:'rt1',kind:'寄往宣教地',node:'s-syd',title:'儿童主日学教材 2 箱 → 邦美蜀西原教会',courier:'dhl',status:'待上门揽收',date:'2026-12-05',note:'由悉尼恩典堂统一联络国际物流上门取件'},
    {id:'rt2',kind:'本地退换',node:'s-syd',title:'示例 · 陈恩慈：书套花色与图片不符',courier:'',status:'已用恩典角现货换货',date:'2026-12-06',note:'本地处理，不寄回产地'},
    {id:'rt3',kind:'本地退换',node:'s-tor',title:'示例 · 何姊妹：一件书套缝线脱开',courier:'',status:'待执事处理',date:'2026-12-06',note:'先在本堂登记，满 5 件再随下一批整箱退回产地修补'},
  ],
  /* 同工申请：主任牧师 → 平台审核（≥30 人 · ≥1000 恩典 · ≥2 年实际牧养经验，需提交证明）；
     牧区执事 → 本牧区主任牧师审批，平台备案（待 Eddie 确认）；牧区管理员 → 平台审核 */
  apps:[
    {id:'ap1',kind:'管理员',who:'示例牧者 阮文恩',from:'主任牧师',parish:'p4',status:'approved',date:'2026-10-02',note:'产地牧区节点：上架认领提案、整箱发货'},
    {id:'ap2',kind:'执事',who:'示例 · 许姊妹',from:'组长/助理牧师',parish:'p1',status:'approved',rec:true,approver:'示例牧者 林恩慈（主任牧师）',date:'2026-10-12',note:'悉尼恩典堂分发点：整箱签收、主日核销、恩典角'},
    {id:'ap3',kind:'管理员',who:'示例牧者 王以琳',from:'主任牧师',parish:'p3',status:'pending',date:'2026-12-04',note:'新加坡河畔福音堂想作为东南亚中转与认领节点'},
    {id:'ap4',kind:'执事',who:'示例 · 周姊妹',from:'组长/助理牧师',parish:'p6',status:'pending',rec:false,approver:'墨尔本姊妹祷告牧区主任牧师',date:'2026-12-05',note:'墨尔本兑换点：需完成执事培训与地址核实'},
    {id:'ap5',kind:'主任牧师',who:'示例 · 梁弟兄',from:'组长/助理牧师',parish:'p2',status:'pending',date:'2026-12-06',note:'申请开设新牧区「多伦多北约克恩典家」',metrics:{members:41,grace:1860,years:3},
      proof:{text:'多伦多恩典华人团契青年与家庭小组牧养 3 年（2023–2026）；推荐人：多伦多恩典华人团契主任牧师',files:['推荐信-多伦多主任牧师.pdf','牧养年度报告 2023–2026.pdf']}},
    {id:'ap6',kind:'执事',who:'示例 · 黄弟兄',from:'组长/助理牧师',parish:'p1',status:'pending',rec:false,approver:'示例牧者 林恩慈（主任牧师）',date:'2026-12-08',note:'悉尼恩典堂增设第二位执事：负责周日分发与恩典角'},
    {id:'ap7',kind:'执事',who:'示例 · 陈姊妹',from:'组长/助理牧师',parish:'p3',status:'pending',rec:false,approver:'示例牧者 王以琳（主任牧师）',date:'2026-12-08',note:'新加坡河畔福音堂：增设主日分发执事'},
  ],
  /* 主任牧师首批名额：平台邀请入驻 */
  /* 牧养津贴核算（2026-11，演示）：gross 认领 + 专项奉献流水；originpay 产地货款；logi 国际物流专项池；net = gross − originpay − logi 扣除产地货款与运费后的净留存；members 正式会籍；checkin 灵粮打卡活跃率 % */
  allow:[
    {node:'s-sgp',parish:'p3',name:'新加坡河畔福音堂',pastor:'示例牧者 王以琳',gross:10000,originpay:4000,logi:2000,net:4000,members:47,gather:true,checkin:76,paid:false,cosign:{platform:{by:'示例 · 平台财务',time:'2026-12-01 09:00'},elder:null}},
    {node:'s-syd',parish:'p1',name:'悉尼恩典堂',pastor:'示例牧者 林恩慈',gross:7800,originpay:3120,logi:1560,net:3120,members:168,gather:true,checkin:82,paid:true,cosign:{platform:{by:'示例 · 平台财务',time:'2026-12-01 09:00'},elder:{by:'示例 · 张长老 · 悉尼恩典堂长执会',time:'2026-12-01 20:15'}}},
    {node:'s-tor',parish:'p2',name:'多伦多恩典华人团契',pastor:'示例 · 多伦多主任牧师',gross:6500,originpay:2600,logi:1300,net:2600,members:92,gather:true,checkin:68,paid:false},
    {node:'s-la',parish:'p5',name:'洛杉矶恩约华人教会',pastor:'示例 · 洛杉矶主任牧师',gross:3900,originpay:1560,logi:780,net:1560,members:26,gather:true,checkin:71,paid:false,grace:{month:1,since:'2026-11',warned:'2026-11-28 10:00',why:'正式会籍 26 人，低于 30 人门槛'},cosign:{platform:null,elder:null}},
    {node:'s-mel',parish:'p6',name:'墨尔本姊妹祷告牧区',pastor:'示例 · 墨尔本主任牧师',gross:2600,originpay:1040,logi:520,net:1040,members:38,gather:true,checkin:41,paid:false,grace:{month:2,since:'2026-10',warned:'2026-10-28 10:00',why:'灵粮打卡活跃率 41%，连续两个月低于 50%'},cosign:{platform:null,elder:null}},
  ],
  /* 恩典角结算（GRC → AGP，约 10 GRC ≈ 1 AGP）：A 并入整箱 · B 牧区物资核销额度 · C 平台直接结算商家 */
  settles:[
    {id:'st1',mode:'daily',party:'s-syd',period:'2026-12（截至 12-10）',grc:1560,status:'pending',cosign:{platform:{by:'示例 · 平台财务',time:'2026-12-10 18:00'},elder:null}},
    {id:'st2',mode:'daily',party:'s-syd',period:'2026-11',grc:4860,status:'done',date:'2026-12-05',cosign:{platform:{by:'示例 · 平台财务',time:'2026-12-04 18:00'},elder:{by:'示例 · 张长老 · 悉尼恩典堂长执会',time:'2026-12-05 09:30'}}},
    {id:'st3',mode:'daily',party:'s-tor',period:'2026 Q4（季结）',grc:2980,status:'pending'},
    {id:'st4',mode:'merchant',party:'m-bne',period:'2026-11',grc:2400,status:'done',date:'2026-12-05'},
    {id:'st5',mode:'merchant',party:'m-hcm',period:'2026-12（截至 12-10）',grc:1500,status:'pending'},
    {id:'st6',mode:'origin',party:'s-syd',period:'下一批整箱 · 西原精品咖啡',grc:1700,status:'batch',prop:'np1'},
  ],
  /* v6：产地牧区近况回音（每月一次实地更新 · 30 秒语音代祷 · 项目里程碑） */
  originUpdates:[
    {id:'ou1',prop:'np1',kind:'photo',date:'2026-11-30',img:'origin-roof',by:'示例牧者 阮文恩 · 邦美蜀西原教会',title:'上一批 500 包的认领款，修好了主日学教室的屋顶',text:'雨季前换上了新的铁皮屋顶和木梁，32 个埃德族孩子主日终于不用再挤在漏雨的角落。谢谢远方弟兄姊妹的记念。'},
    {id:'ou2',prop:'np1',kind:'voice',date:'2026-12-06',dur:30,by:'示例牧者 阮文恩',title:'30 秒语音代祷 · 为本批咖啡的采收',lines:[[0,'亲爱的主，我们为远方认领这批咖啡的弟兄姊妹感谢你。'],[8,'求你保守采收与烘焙的每一双手，'],[15,'也保守整箱平安运到悉尼、多伦多与新加坡。'],[22,'愿这份爱宴伴手礼，成为圣诞节里彼此的祝福。奉主名，阿们。']]},
    {id:'ou3',prop:'np1',kind:'milestone',date:'2026-12-09',by:'示例 · 产地合作社',title:'本批已采收 500 包所需生豆，烘焙进度 320 / 500',text:'预计 12-18 完成烘焙与分装，12-20 整箱交给国际物流。'},
  ],
  slots:{total:10,filled:3,names:['示例牧者 阮文恩 · 邦美蜀西原教会','示例牧者 林恩慈 · 悉尼恩典堂','示例牧者 王以琳 · 新加坡河畔福音堂']},
  tickets:[
    {id:'CS-1201',subject:'主日领取码扫不出来',who:'示例 · 王阿姨',node:'s-syd',status:'待处理',createdAt:'2026-12-07 09:12',msgs:[{from:'user',time:'2026-12-07 09:12',text:'我的领取码在主日扫码时一直没反应，能帮我看看吗？'}]},
    {id:'CS-1202',subject:'整箱到货有一罐蜂蜜破损',who:'示例 · 许姊妹（牧区执事）',node:'s-syd',status:'已转同工',createdAt:'2026-12-05 18:40',msgs:[{from:'user',time:'2026-12-05 18:40',text:'整箱里有一罐蜂蜜裂了，拍了照片。'},{from:'platform',time:'2026-12-05 19:05',text:'已记录，会按整箱保险向产地与快递核对；本堂先用恩典角现货替换（演示）。'}]},
    {id:'CS-1203',subject:'恩典兑换后库存显示不对',who:'示例 · 周姊妹',node:'s-syd',status:'已完成',createdAt:'2026-12-03 13:02',msgs:[{from:'user',time:'2026-12-03 13:02',text:'兑换了两瓶食用油，库存没有减少。'},{from:'platform',time:'2026-12-03 13:30',text:'执事核销后库存会同步，已为你补记。'}]},
  ],
  log:[],
};
const ND_CHAIN_LABEL={origin:'产地价（产地牧区供货 → 圣约主金库）',freight:'国际物流与清关分摊（认领牧区承担 → 国际物流专项池）',clear:'清关 · 保险 · 分箱',handle:'本堂分发与损耗'};
const ND_CHAIN_COLOR={origin:'#8A6A2A',freight:'#B5603A',clear:'#E3C27C',handle:'#B5603A'};
const ndChainSum=p=>Math.round(p.chain.reduce((a,c)=>a+c[1],0)*100)/100;
const ND_SRC={origin:'产地合作物品',daily:'牧区自备日常物资',merchant:'外部合作商家货源'};
const ND_MODE={origin:'A',daily:'B',merchant:'C'};
const ND_SRC_NOTE={origin:'模式 A · 与宣教好物认领同源，不提前备货：信徒用 GRC 兑换后，直接并入本堂下一批整箱集货名单，从产地发出，到货后在本堂分发。',daily:'模式 B（默认主推）· 牧区自备的米、油、盐等日常物资：信徒用 GRC 扫码兑换后，系统扣减 GRC，并按约 10 GRC ≈ 1 AGP 给本牧区记入 AGP 物资核销额度，按月 / 按季统一结算。',merchant:'模式 C · 外部合作商家货源（模式待讨论）：平台直接用圣约主金库 AGP 与商家统一集采结算，教会只负责见证与分发；商家也可作为认证分发节点（地图赭红色）。演示。'};
const ND_STATUS={claiming:'认领中',full:'已满额 · 待集货',shipping:'整箱运输中',shipped:'已发运 · 分发中',done:'已完成'};
const ND_CLAIM_ST={pending:'待产地确认',approved:'已确认',shipped:'整箱运输中',received:'已签收 · 分发中'};
const ndClone=o=>JSON.parse(JSON.stringify(o));

/* ---------------------------------------------------------------------
   《恩典币公示公用账本》· 圣约主金库（演示数据，单位：圣爱币 AGP）
   流入：信徒奉献 · 宣教好物认领 · 专项奉献 → 先扣除硬性款项（产地合作社结汇货款、国际物流专项池）→ 主金库净留存
   → 按五项公示科目列支（比例后台可调，合计 100%）。实际法币结算与合规方案待定；演示，未上链。
   --------------------------------------------------------------------- */
const ND_L_IN=[['offer','信徒奉献'],['claim','宣教好物认领'],['special','专项奉献']];
const ND_L_HARD=[['originpay','产地合作社结汇货款'],['logi','国际物流专项池']];
const ND_POOLS=[
  {k:'p1',name:'主任牧师及牧养同工薪资池',sub:'同工生活供应',pct:35,min:35,max:40,color:'#7A5A22',subs:[['pst','主任牧师牧养津贴（基础 + 牧养津贴）'],['asst','助理牧师 / 宣教士拓荒津贴']],
    desc:'全职 / 带职牧养津贴：主任牧师约 25%（基础牧养保障 10% + 堂会流通牧养津贴 15%），助理牧师与宣教士拓荒津贴约 10%，按月以 AGP 发放并公示。'},
  {k:'p2',name:'宣教与纯爱救助预备池',sub:'GRC 实物兑付储备',pct:25,min:25,max:30,color:'#B5603A',subs:[['grc','GRC 实物兑付储备'],['advance','产地教会无息生产预付款'],['relief','突发急难纯爱救助']],
    desc:'支撑恩典金（GRC）在恩典角的实物兑付、亚非拉产地教会的无息生产预付款，以及突发灾情时的纯爱急难救助。'},
  {k:'p3',name:'平台技术与圣约基建运维',sub:'如同教会的房租与水电',pct:20,min:15,max:20,color:'#C9A24E',subs:[['srv','恩典服务器成本'],['gas','区块链 Gas 代付'],['audit','全球网络与审计费']],
    desc:'对应传统教会的房租、水电与日常办公：恩典服务器、区块链 Gas 代付（信徒零手续费）、全球网络与第三方审计。'},
  {k:'p4',name:'线下牧区活动与恩典角补贴',sub:'日用饮食与团契活动',pct:15,min:10,max:15,color:'#7A8240',subs:[['tea','主日茶歇与爱宴'],['corner','恩典角日常物资周转损耗']],
    desc:'补贴各认证牧区的主日茶歇、爱宴等线下团契，以及恩典角日常物资的周转损耗。'},
  {k:'p5',name:'普世宣教拓荒机动基金',sub:'创世牧区冷启动',pct:5,min:5,max:5,color:'#D8BE86',subs:[['genesis','创世牧区冷启动（首批 10 个）'],['outreach','跨区福音推广']],
    desc:'扶持首批 10 个创世牧区的冷启动宣教活动与跨区福音推广。'},
];
const ND_L_OUT=ND_POOLS.flatMap(p=>p.subs);
const ND_L_POOL=Object.fromEntries(ND_POOLS.flatMap(p=>p.subs.map(s=>[s[0],p.k])));
const ND_POOL=Object.fromEntries(ND_POOLS.map(p=>[p.k,p]));
const ND_L_NAME=Object.fromEntries(ND_L_IN.concat(ND_L_HARD,ND_L_OUT));
const ND_L_COLOR=Object.assign({offer:'#B8913F',claim:'#8A6A2A',special:'#D9B76A',originpay:'#A88A5C',logi:'#C98A62'},Object.fromEntries(ND_POOLS.flatMap(p=>p.subs.map(s=>[s[0],p.color]))));
const ND_L_OPEN=62000;
const ND_ALLOC_DEFAULT={p1:35,p2:25,p3:20,p4:15,p5:5};
function ndLedgerSeed(){
  const M=['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
  const offer=[18200,19400,20100,21600,23800,14200],claim=[13000,16900,19500,26000,32500,15600],special=[4200,3800,6100,5200,7400,3100];
  const F={p1:.97,p2:.55,p3:.93,p4:.9,p5:.72},FD={p1:0,p2:.22,p3:.6,p4:.45,p5:.3};
  const W={pst:.714,asst:.286,grc:.62,advance:.28,relief:.1,srv:.46,gas:.18,audit:.36,tea:.58,corner:.42,genesis:.7,outreach:.3};
  const T={pst:'主任牧师牧养津贴 · 创世牧区（双轨：基础 10% + 牧养津贴 15%）',asst:'助理牧师 / 宣教士拓荒津贴',grc:'GRC 实物兑付储备 · 恩典角结算',advance:'产地教会无息生产预付款',relief:'纯爱急难救助',
    srv:'恩典服务器 · 云主机与数据库',gas:'区块链 Gas 代付（信徒零手续费）',audit:'全球网络与第三方审计',tea:'主日茶歇与爱宴补贴',corner:'恩典角日常物资周转损耗',genesis:'创世牧区冷启动宣教活动',outreach:'跨区福音推广'};
  const MEMO={pst:'按公示标准发放，详见牧养津贴核算',asst:'12 位注册宣教士与助理牧师',grc:'模式 B 牧区物资核销额度 / 模式 C 商家集采',advance:'邦美蜀西原教会 · 雨季育苗',relief:'',srv:'',gas:'BSC 演示网络',audit:'',tea:'各认证牧区',corner:'',genesis:'',outreach:''};
  const DAY={pst:28,asst:28,grc:10,advance:16,relief:22,srv:3,gas:5,audit:12,tea:19,corner:24,genesis:14,outreach:26};
  const r10=x=>Math.round(x/10)*10;
  const E=[];let n=0;const add=(m,d,dir,cat,title,amt,memo,pub=true)=>{if(amt>0)E.push({id:'L'+String(++n).padStart(3,'0'),date:m+'-'+String(d).padStart(2,'0'),dir,cat,title,amt,memo:memo||'',by:'示例 · 平台财务',pub})};
  M.forEach((m,i)=>{
    const dec=i===5;const wk=dec?[[2,.47],[9,.53]]:[[7,.24],[14,.26],[21,.25],[28,.25]];
    let rest=offer[i];wk.forEach(([d,r],k)=>{const a=k===wk.length-1?rest:Math.round(offer[i]*r/100)*100;rest-=a;add(m,d,'in','offer','信徒奉献 · 第 '+(k+1)+' 周汇总',a,'法币无感充值 → AGP 奉献')});
    const c1=Math.round(claim[i]*.6/13)*13;add(m,dec?4:9,'in','claim','宣教好物认领 · 西原精品咖啡（13 AGP / 包）',c1,'认领牧区：悉尼 · 多伦多 · 新加坡');add(m,dec?8:23,'in','claim','宣教好物认领 · K\'Ho 手织圣经书套 / 野生蜂蜜',claim[i]-c1,'');
    add(m,dec?6:15,'in','special','专项奉献 · '+['夏季青年营','宣教士培训','秋收感恩','产地屋顶修缮','圣诞关怀','平安夜崇拜'][i],special[i],'');
    const lg=Math.round(claim[i]*3/13),op=Math.round(claim[i]*6/13);
    add(m,dec?9:25,'hard','logi','国际物流专项池 · 整箱海空运与清关',lg,'认领牧区承担，按 3 AGP / 包分摊（演示）');
    add(m,dec?9:26,'hard','originpay','产地合作社结汇货款 · 邦美蜀 / 郎边',op,'硬性货款，先于净留存扣除（演示）');
    const net=offer[i]+special[i]+claim[i]-lg-op;
    ND_POOLS.forEach(p=>{const alloc=net*p.pct/100;const f=dec?FD[p.k]:F[p.k];p.subs.forEach(([c])=>{const a=r10(alloc*f*W[c]);if(a>0)add(m,dec&&DAY[c]>10?10:DAY[c],'out',c,T[c],a,MEMO[c])})});
  });
  E.push({id:'L'+String(++n).padStart(3,'0'),date:'2026-12-10',dir:'out',cat:'tea',title:'圣诞爱宴场地与餐食（待核）',amt:1800,memo:'草稿：待平台财务核对发票后公示',by:'示例 · 平台财务',pub:false});
  E.push({id:'L'+String(++n).padStart(3,'0'),date:'2026-12-10',dir:'in',cat:'claim',title:'宣教好物认领 · 野生蜂蜜（待到账）',amt:900,memo:'草稿：认领款确认后公示',by:'示例 · 平台财务',pub:false});
  E.sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
  return {opening:ND_L_OPEN,entries:E};
}
/* 按月汇总：inc 流入合计 · hard 硬性扣除 · net 主金库净留存 · out 五项列支 · pool 各科目列支 */
function ndLedgerMonths(db,pubOnly=true){
  const L=(db.ledger&&db.ledger.entries)||[];const m={};
  L.filter(e=>!pubOnly||e.pub).forEach(e=>{const k=e.date.slice(0,7);const o=m[k]||(m[k]={m:k,inc:0,hard:0,net:0,out:0,by:{},pool:{p1:0,p2:0,p3:0,p4:0,p5:0}});
    if(e.dir==='in')o.inc+=e.amt;else if(e.dir==='rev')o.inc-=e.amt;else if(e.dir==='hard')o.hard+=e.amt;else{o.out+=e.amt;const pk=ND_L_POOL[e.cat];if(pk)o.pool[pk]+=e.amt}
    o.by[e.cat]=(o.by[e.cat]||0)+e.amt;o.net=o.inc-o.hard});
  return Object.values(m).sort((a,b)=>a.m.localeCompare(b.m));
}
/* 五项科目：按配置比例的应列支（净留存 × 比例）与已列支 */
function ndAlloc(db){return Object.assign({},ND_ALLOC_DEFAULT,db.alloc||{})}
function ndPoolStats(db,month,pubOnly=true){
  const ms=ndLedgerMonths(db,pubOnly).filter(x=>!month||x.m===month);const al=ndAlloc(db);const net=ms.reduce((a,x)=>a+x.net,0);
  return ND_POOLS.map(p=>{const spent=ms.reduce((a,x)=>a+x.pool[p.k],0);const alloc=Math.round(net*al[p.k]/100);return Object.assign({},p,{pct:al[p.k],alloc,spent,left:alloc-spent})});
}
function ndLedgerCats(db,month,pubOnly=true){return ndPoolStats(db,month,pubOnly).map(p=>({k:p.k,l:p.name,v:p.spent,c:p.color})).filter(x=>x.v>0)}
function ndLedgerBalance(db,pubOnly=true){const ms=ndLedgerMonths(db,pubOnly);return (db.ledger?db.ledger.opening:ND_L_OPEN)+ms.reduce((a,x)=>a+x.net-x.out,0)}
/* 主任牧师双轨牧养津贴：基础 10%（≥30 人 + 正常聚会 + 灵粮打卡）+ 牧养津贴 15%（认领与专项奉献净留存） */
const ND_ALLOW={base:10,perf:15,asst:10,minMembers:30,minCheckin:50};
function ndAllowCalc(o,simMonth){
  const net=+o.net||0,perfNet=o.perfNet==null?net:+o.perfNet;const ok=(+o.members||0)>=ND_ALLOW.minMembers&&o.gather!==false&&(+o.checkin||0)>=ND_ALLOW.minCheckin;
  /* v6 宽限期：首次未达标的当月为宽限期（第 1 个月），基础牧养保障照常发放并发关怀预警；连续第 2 个月仍未达标，基础部分暂停（牧养津贴部分照常） */
  const gm=simMonth||(o.grace&&o.grace.month)||0;const graceProtect=!ok&&gm===1;
  const base=(ok||graceProtect)?Math.round(net*ND_ALLOW.base)/100:0,perf=Math.round(perfNet*ND_ALLOW.perf)/100,asst=Math.round(net*ND_ALLOW.asst)/100;
  return {ok,graceProtect,graceMonth:ok?0:gm,base,perf,total:Math.round((base+perf)*100)/100,asst,pct:net?Math.round((base+perf)/net*1000)/10:0};
}
/* v6 探访关怀转赠：分类 */
const ND_VISIT_CAT={elder:'病患长者',mom:'产后姊妹',newfam:'新移民家庭',deacon:'交由执事统筹'};
/* v6 异常冲正预演：fail 流标全额退款（AGP 原路退回 + GRC / 圣爱果回滚）；damage 破损理赔（物流专项池先行补发，向快递保险追偿） */
function ndReversal(db,pid,kind,dmgUnits){
  const p=db.proposals.find(x=>x.id===pid);if(!p)return null;const js=db.joins.filter(j=>j.prop===pid);
  const o=(p.chain.find(c=>c[0]==='origin')||[0,0])[1],f=(p.chain.find(c=>c[0]==='freight')||[0,0])[1];
  if(kind==='fail'){const rows=js.map(j=>{const amt=j.amt!=null?j.amt:j.qty*p.perUnit;return {id:j.id,name:j.name,node:j.node,qty:j.qty,agp:amt,grc:ndGrace(amt),fruit:ndFruit(amt)}});
    const sum=k=>Math.round(rows.reduce((a,r)=>a+r[k],0)*100)/100;return {kind,p,rows,agp:sum('agp'),grc:sum('grc'),fruit:sum('fruit')}}
  const n=dmgUnits||6;const unit=Math.round((o+f)*100)/100;return {kind,p,units:n,unit,cost:Math.round(n*unit*100)/100};
}
function ndSeed(){const s=ndClone(NODE_SEED);s.version=ND_VERSION;s.seq=500;s.ledger=ndLedgerSeed();s.alloc=Object.assign({},ND_ALLOC_DEFAULT);s.allocLog=[{time:'2026-12-01 09:00',who:'示例 · 平台财务',text:'按 Eddie 方案设定默认比例 35 / 25 / 20 / 15 / 5'}];return s}
function ndLoad(){try{const r=localStorage.getItem(NODE_KEY);if(r){const d=JSON.parse(r);if(d&&d.version===ND_VERSION)return d}}catch(e){}return ndSeed()}
function ndSave(db){try{localStorage.setItem(NODE_KEY,JSON.stringify(db))}catch(e){}}
const ndNode=(db,id)=>db.nodes.find(n=>n.id===id);
const ndProp=(db,id)=>db.proposals.find(p=>p.id===id);
const ndNodeOfParish=(db,pid)=>db.nodes.find(n=>n.parishId===pid&&n.type==='steward');
function ndClaimed(db,pid){return db.claims.filter(c=>c.prop===pid&&c.status!=='pending'&&c.status!=='declined').reduce((a,c)=>a+c.qty,0)}
function ndPending(db,pid){return db.claims.filter(c=>c.prop===pid&&c.status==='pending').reduce((a,c)=>a+c.qty,0)}
function ndNodeCount(db,pid){return new Set(db.claims.filter(c=>c.prop===pid&&c.status!=='pending'&&c.status!=='declined').map(c=>c.node)).size}
function ndPct(db,pid){const p=ndProp(db,pid);return p?Math.min(100,Math.round(ndClaimed(db,pid)/p.total*100)):0}
function ndJoined(db,pid,node){return db.joins.filter(j=>j.prop===pid&&j.node===node).reduce((a,j)=>a+j.qty,0)}
function ndClaimOf(db,pid,node){return db.claims.find(c=>c.prop===pid&&c.node===node&&c.status!=='declined')}
function ndNextCode(db,node){db.seq=(db.seq||500)+1;return 'NODE-'+String(node||'x').replace(/^s-/,'').toUpperCase()+'-'+String(db.seq).padStart(4,'0')}
function ndLog(db,who,what){db.log.unshift({time:new Date().toISOString().slice(0,16).replace('T',' '),who,what});db.log=db.log.slice(0,60)}
/* 演示二维码：按字符串生成稳定的点阵（不是真实可扫码的 QR，仅示意） */
function ndQR(str,size=148,fg='#2A1B10'){
  let h=2166136261;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
  const N=25,c=size/N;let r='';const rnd=()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h%100};
  const finder=(x,y)=>`<rect x="${x*c}" y="${y*c}" width="${7*c}" height="${7*c}" fill="${fg}"/><rect x="${(x+1)*c}" y="${(y+1)*c}" width="${5*c}" height="${5*c}" fill="#FBF6EA"/><rect x="${(x+2)*c}" y="${(y+2)*c}" width="${3*c}" height="${3*c}" fill="${fg}"/>`;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    if((x<8&&y<8)||(x>N-9&&y<8)||(x<8&&y>N-9))continue;
    if(rnd()<46)r+=`<rect x="${(x*c).toFixed(2)}" y="${(y*c).toFixed(2)}" width="${c.toFixed(2)}" height="${c.toFixed(2)}"/>`;
  }
  return `<svg class="nd-qr" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="演示领取码"><rect width="${size}" height="${size}" fill="#FBF6EA"/><g fill="${fg}">${r}</g>${finder(0,0)}${finder(N-7,0)}${finder(0,N-7)}</svg>`;
}
