/* =====================================================================
   圣爱工坊 · 共享电商逻辑（同工机构管理端 /partner/ 与手机 App /app/ 共用）
   数据：构建时内嵌 ../shared/commerce-demo.json → 常量 COMMERCE_SEED
   运行时：两边读写同一个 localStorage 键 sag_commerce_v1（同源），App 下单 → 机构端可见。
   ===================================================================== */
const COMMERCE_KEY='sag_commerce_v1';
const CM_VERSION=COMMERCE_SEED.version;
const CM_ORDER_FLOW=[
  {id:'review',  label:'待平台审核', short:'平台审核', actor:'platform', desc:'用户下单后，由圣爱工坊平台客服先接待、核对订单'},
  {id:'accept',  label:'待接单',     short:'转给机构', actor:'platform', desc:'平台审核通过，已转单给同工机构，等待机构接单'},
  {id:'toship',  label:'待发货',     short:'机构接单', actor:'partner',  desc:'同工机构已接单，准备包装发货'},
  {id:'shipped', label:'已发货',     short:'已发货',   actor:'partner',  desc:'同工机构已交寄快递，物流运输中'},
  {id:'delivered',label:'已签收',    short:'已签收',   actor:'courier',  desc:'买家已签收或已到牧区自提'},
  {id:'after',   label:'售后',       short:'售后',     actor:'platform', desc:'退货 / 退款 / 补发，平台可仲裁'},
];
const CM_STATUS=Object.fromEntries(CM_ORDER_FLOW.map(s=>[s.id,s]));
const CM_STEP_LABEL={placed:'用户下单',review:'平台审核',dispatch:'转给同工机构',accept:'机构接单',shipped:'已发货',delivered:'已签收',after:'售后'};
const cmClone=o=>JSON.parse(JSON.stringify(o));

function cmSeed(){
  const s=cmClone(COMMERCE_SEED);
  s.version=CM_VERSION;s.seq=200;
  return s;
}
function cmLoad(){
  try{const raw=localStorage.getItem(COMMERCE_KEY);if(raw){const d=JSON.parse(raw);if(d&&d.version===CM_VERSION)return d}}catch(e){}
  return cmSeed();
}
function cmSave(db){try{localStorage.setItem(COMMERCE_KEY,JSON.stringify(db))}catch(e){}}

/* ---------- 查询 ---------- */
const cmRegion=id=>COMMERCE_SEED.regions.find(r=>r.id===id);
const cmRegionName=id=>{const r=cmRegion(id);return r?r.name:id};
const cmRegionShort=id=>{const r=cmRegion(id);return r?r.short:id};
const cmCountry=id=>COMMERCE_SEED.countries.find(c=>c.id===id);
const cmCountryName=id=>{const c=cmCountry(id);return c?c.name:id};
const cmRegionOfCountry=cid=>{const c=cmCountry(cid);return c?c.region:null};
const cmCarrier=id=>COMMERCE_SEED.carriers.find(c=>c.id===id);
const cmCarrierName=id=>{const c=cmCarrier(id);return c?c.name:id};
const cmShop=(db,id)=>db.shops.find(s=>s.id===id);
const cmProduct=(db,id)=>db.products.find(p=>p.id===id);
function cmSku(db,pid,sid){const p=cmProduct(db,pid);if(!p)return null;return p.skus.find(s=>s.id===sid)||p.skus[0]}
const cmUsd=n=>'$'+(Math.round((+n||0)*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const cmSag=usd=>usd==null?null:+((+usd)*COMMERCE_SEED.sagPerUsd).toFixed(1);
const cmOrder=  (db,id)=>db.orders.find(o=>o.id===id);

function cmSellable(p,regionId){return !!p&&p.status==='在售'&&(p.regions||[]).includes(regionId)}

/* 计费重量：实重与体积重（长×宽×高 / 5000）取大 */
function cmChargeableG(weightG,dims){
  let vol=0;if(dims&&dims.length===3)vol=dims[0]*dims[1]*dims[2]/5000*1000;
  return Math.max(weightG||0,vol||0);
}
/* 某个运费规则在给定重量 / 商品金额下的运费 */
function cmFeeOfOption(op,chargeG,goodsUsd){
  if(!op)return null;
  let fee=0;
  if(op.feeType==='weight'){
    const kg=Math.max(1,Math.ceil((chargeG||0)/1000));
    fee=(op.firstKgUsd||0)+Math.max(0,kg-1)*(op.addKgUsd||0);
  }else fee=op.flatUsd||0;
  const free=op.freeThresholdUsd!=null&&goodsUsd>=op.freeThresholdUsd;
  return {fee:free?0:+fee.toFixed(2),free,raw:+fee.toFixed(2)};
}
/* 某店铺 + 地区 的运费模板里启用的快递（可按商品的配送方式覆盖过滤） */
function cmTemplateOptions(db,shopId,regionId,productIds){
  const t=db.templates.find(x=>x.shopId===shopId&&x.regionId===regionId);
  if(!t)return [];
  let opts=t.options.filter(o=>o.enabled);
  (productIds||[]).forEach(pid=>{
    const p=cmProduct(db,pid);
    const ov=p&&p.shipOverrides&&p.shipOverrides[regionId];
    if(ov&&ov.length)opts=opts.filter(o=>ov.includes(o.carrierId));
  });
  return opts;
}
/* 结账：按店铺分组，返回每组可用快递与运费
   lines: [{productId, skuId, qty}] ; regionId
   → [{shopId, lines:[...含 sellable], goodsUsd, weightG, sellableAll, options:[{carrierId,fee,eta,free}]}] */
function cmQuote(db,lines,regionId){
  const groups={};
  lines.forEach(l=>{
    const p=cmProduct(db,l.productId);const shopId=p?p.shopId:'sample';
    (groups[shopId]=groups[shopId]||[]).push(l);
  });
  return Object.keys(groups).map(shopId=>{
    const ls=groups[shopId].map(l=>{
      const p=cmProduct(db,l.productId);const s=cmSku(db,l.productId,l.skuId);
      return Object.assign({},l,{product:p,sku:s,sellable:cmSellable(p,regionId)});
    });
    const ok=ls.filter(x=>x.sellable);
    const goodsUsd=+ok.reduce((a,x)=>a+((x.sku&&x.sku.usd)||0)*x.qty,0).toFixed(2);
    const weightG=ok.reduce((a,x)=>a+cmChargeableG((x.sku&&x.sku.weightG)||0,x.sku&&x.sku.dims)*x.qty,0);
    const options=ok.length?cmTemplateOptions(db,shopId,regionId,ok.map(x=>x.productId)).map(o=>{
      const f=cmFeeOfOption(o,weightG,goodsUsd);
      return {carrierId:o.carrierId,fee:f.fee,free:f.free,raw:f.raw,eta:o.eta};
    }):[];
    return {shopId,lines:ls,goodsUsd,weightG,sellableAll:ls.every(x=>x.sellable),hasSellable:ok.length>0,options};
  });
}

/* ---------- 订单号 ---------- */
function cmNextOrderId(db){
  db.seq=(db.seq||200)+1;
  return 'SAG-261204-'+String(db.seq).padStart(4,'0');
}
function cmTrackingNo(carrierId){
  const pre={ghn:'GHN',ghtk:'GHTK',viettel:'VTP',vnpost:'VNP',jnt:'JNT',dhl:'DHL',fedex:'FDX',ups:'1Z',ems:'EV',sf:'SF',cainiao:'CN',pickup:'PK'}[carrierId]||'TRK';
  let n='';for(let i=0;i<9;i++)n+=Math.floor(Math.random()*10);
  return pre+n+(carrierId==='ems'?'VN':'');
}
