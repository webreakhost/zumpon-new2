import {availableProduct,publicProduct,publicCatalogue,publicChrome,routes,routeRecord,seoFor,resolvePath,matchesCategory} from '../src/siteModel.js';
import {assertRoutes,snapshotRoutes,recordRedirects,changeCategory,changeContent,changeSite,productExtra,decodeMedia,imageRef} from './cms.js';
import {randomBytes,randomUUID,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
const token=()=>randomBytes(32).toString('hex'), digest=t=>createHash('sha256').update(String(t||'')).digest('hex'), now=()=>new Date().toISOString(), id=()=>randomUUID();
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const str=(v,max=150)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const email=v=>typeof v==='string'&&v.length<=150&&/^\S+@[^\s@]+\.[^\s@]+$/.test(v);
const norm=v=>String(v||'').trim().toLowerCase();
const num=(v,min=0,max=1e7)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const passwordOk=v=>typeof v==='string'&&v.length>=8&&v.length<=128;
const hashPassword=p=>{const salt=randomBytes(16).toString('hex');return {salt,hash:scryptSync(p,salt,64).toString('hex')}};
const validPassword=(u,p)=>typeof p==='string'&&p.length<=128&&timingSafeEqual(Buffer.from(u.hash,'hex'),scryptSync(p,u.salt,64));
const safeUser=u=>({id:u.id,name:u.name,email:u.email,role:u.role});
const publicSettings=s=>({name:s.name,email:s.email,maintenance:s.maintenance,shippingFee:s.shippingFee,codEnabled:s.codEnabled,pinPrefixes:s.pinPrefixes});
const userOrders=(s,u)=>s.orders.filter(o=>o.customerId===u.id).map(o=>({id:o.id,date:o.createdAt,status:o.status,total:o.total,items:o.items.map(({qty,...x})=>({...x,quantity:qty})),tracking:o.tracking||'',discount:o.discount,shipping:o.shipping}));
const viewProduct=(s,p)=>{const reviews=s.reviews.filter(r=>r.productId===p.id&&r.status==='Published'),distribution={1:0,2:0,3:0,4:0,5:0};for(const r of reviews)distribution[r.rating]++;return {...publicProduct(s,p),reviewDemo:{distribution,examples:reviews.map(r=>({rating:r.rating,headline:r.headline,body:r.comment}))}}};
const available=(s,p)=>availableProduct(p,s);
const pinOk=(s,pin)=>/^[1-9]\d{5}$/.test(pin)&&(!s.settings.pinPrefixes.trim()||s.settings.pinPrefixes.split(',').some(x=>pin.startsWith(x.trim())));


const vendorSummary=(s,v)=>({id:v.id,shopName:v.shopName,contactName:v.contactName,email:s.users.find(u=>u.id===v.userId)?.email||'',phone:v.phone,city:v.city,state:v.state,gstin:v.gstin,description:v.description,status:v.status,note:v.note||'',joined:v.joined});


function getTrustedOrigins() {
  const configured = process.env.TRUSTED_ORIGINS || '';

  return new Set(
    configured
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
      .map((origin) => {
        try {
          return new URL(origin).origin;
        } catch {
          throw new Error(`Invalid trusted origin: ${origin}`);
        }
      })
  );
}

function adminView(s){return {vendors:s.vendors.map(v=>vendorSummary(s,v)),products:s.products,categories:s.categories,orders:s.orders,customers:s.users.filter(u=>u.role==='customer').map(u=>({id:u.id,name:u.name,email:u.email,joined:u.joined.slice(0,10),status:'Active'})),banners:s.banners,coupons:s.coupons,reviews:s.reviews,tickets:s.tickets,newsletter:s.newsletter,settings:s.settings,pages:s.pages,blogs:s.blogs,blogCategories:s.blogCategories,brands:s.brands,site:s.site,media:s.media,urls:routes(s,{includeDrafts:true}),redirects:s.redirects}}
function adminChange(s,kind,item,remove){
 if(kind==='categories'){changeCategory(s,item,remove);return}if(['pages','blogs','blogCategories','brands'].includes(kind)){changeContent(s,kind,item,remove);return}
 const allowed=['products','banners','coupons','reviews','orders','tickets'];if(!allowed.includes(kind))fail(404,'Unknown resource');
 const records=s[kind],old=records.find(x=>x.id===item.id);
 if(remove){if(!old)fail(404,'Record not found');if(!['products','categories','banners','coupons'].includes(kind))fail(400,'This record cannot be deleted');if(kind==='categories'&&s.products.some(p=>p.category===old.name))fail(409,'Reassign products first');if(kind==='products'&&s.orders.some(o=>o.items.some(i=>i.id===old.id)))fail(409,'Archive this product instead: it has order history');s[kind]=records.filter(x=>x.id!==item.id);return}
 let value;
 if(kind==='products'){
  if(!str(item.name)||!str(item.sku,100)||!str(item.description,3000)||!num(item.price,1)||!num(item.originalPrice,item.price)||!Number.isInteger(item.stock)||!num(item.stock,0,1e6)||!['Active','Draft'].includes(item.status)||!Number.isInteger(item.tile)||!num(item.tile,0,13)||records.some(x=>x.id!==item.id&&norm(x.sku)===norm(item.sku)))fail(400,'Invalid or duplicate product');
  const sizes=item.sizes,colors=item.colors;if(!Array.isArray(sizes)||!sizes.length||sizes.length>30||!sizes.every(v=>str(v,40))||!Array.isArray(colors)||!colors.length||colors.length>25||!colors.every(c=>str(c.name,60)&&/^#[0-9a-f]{6}$/i.test(c.hex)))fail(400,'Invalid variants');
  value={id:old?.id||id(),...(old?.vendorId?{vendorId:old.vendorId,moderation:item.status==='Active'?'Approved':old.moderation==='Approved'?'Draft':old.moderation,reviewNote:old.reviewNote||''}:{}),name:item.name.trim(),sku:item.sku.trim(),...productExtra(s,item,old),price:item.price,originalPrice:item.originalPrice,stock:item.stock,status:item.status,tile:item.tile,description:item.description,tag:str(item.tag,40)?item.tag:'New arrival',sizes:[...new Set(sizes)],colors:colors.map(c=>({name:c.name,hex:c.hex,variantTile:null})),color:colors[0].name,swatch:colors[0].hex,reviewDemo:{distribution:{1:0,2:0,3:0,4:0,5:0},examples:[]}};
 }else if(kind==='banners'){
  if(!str(item.title,150)||!str(item.description,400)||!item.image||!['Active','Draft'].includes(item.status))fail(400,'Invalid banner');value={id:old?.id||id(),title:item.title,description:item.description,image:['hero-one.png','hero-two.png'].includes(item.image)?item.image:imageRef(s,item.image),status:item.status};
 }else if(kind==='coupons'){
  if(!/^[A-Z0-9_-]{2,40}$/.test(item.code)||!['Percent','Fixed'].includes(item.type)||!num(item.value,1,item.type==='Percent'?100:1e6)||!num(item.min)||!['Active','Draft'].includes(item.status)||records.some(x=>x.id!==item.id&&x.code===item.code))fail(400,'Invalid or duplicate coupon');value={id:old?.id||id(),code:item.code,type:item.type,value:item.value,min:item.min,status:item.status};
 }else if(kind==='reviews'){if(!old||!['Pending','Published','Rejected'].includes(item.status))fail(400,'Invalid review status');value={...old,status:item.status}}
 else if(kind==='tickets'){if(!old||!['Open','In progress','Resolved'].includes(item.status))fail(400,'Invalid ticket status');value={...old,status:item.status}}
 else if(kind==='orders'){
  if(!old||!['Pending','Processing','Shipped','Delivered','Cancelled'].includes(item.status)||!['Paid','Pending'].includes(item.payment))fail(400,'Invalid order status');
  if(old.status==='Cancelled'&&item.status!=='Cancelled')fail(409,'Cancelled orders cannot be reopened');
  if(old.status==='Delivered'&&item.status!=='Delivered')fail(409,'Delivered orders require support/return handling');
  if(item.status==='Cancelled'&&old.status!=='Cancelled'){if(old.payment==='Paid'||item.payment==='Paid')fail(409,'Resolve the paid order refund manually before cancellation');for(const i of old.items){const p=s.products.find(p=>p.id===i.id);if(p)p.stock+=i.qty}}
  value={...old,status:item.status,payment:item.payment,tracking:str(item.tracking,120)?item.tracking:''};
 }
 if(kind==='products'&&value.vendorId&&value.status==='Active'&&(!value.image||!s.vendors.some(v=>v.id===value.vendorId&&v.status==='Approved')))fail(409,'Approve vendor and add real product image before publishing');
 if(old)s[kind]=records.map(x=>x.id===old.id?value:x);else records.push(value);
}
export function bootstrapAdmin(store,{email:address=process.env.ADMIN_EMAIL,password=process.env.ADMIN_PASSWORD}={}){
 if(!address&&!password)return;
 if(!email(address)||!passwordOk(password)||password.length<12)throw Error('Set valid ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters).');
 store.write(s=>{if(s.users.some(u=>u.role==='admin'))return;if(s.users.some(u=>u.email===norm(address)))throw Error('Admin email already used by customer');s.users.push({id:id(),email:norm(address),name:'Store Admin',role:'admin',joined:now(),...hashPassword(password),profile:{name:'Store Admin',phone:''},addresses:[]})});
}
// export function createStoreApi(store,{developmentReset=false,secureCookies=false,mailWebhook=process.env.MAIL_WEBHOOK_URL,mailSecret=process.env.MAIL_WEBHOOK_SECRET,publicUrl=process.env.PUBLIC_URL||'http://localhost:3001'}={}){
//  const rate=new Map();



export function createStoreApi(store, {
  developmentReset = false,
  secureCookies = false,
  mailWebhook = process.env.MAIL_WEBHOOK_URL,
  mailSecret = process.env.MAIL_WEBHOOK_SECRET,
  publicUrl = process.env.PUBLIC_URL || 'http://localhost:3001'
} = {}) {
  const rate = new Map();
  const trustedOrigins = getTrustedOrigins();
 function throttle(req,key,limit=30){const t=Date.now();if(rate.size>5000){for(const [k,v] of rate)if(v.until<t)rate.delete(k);if(rate.size>5000)fail(503,'Try again later')};const k=req.socket.remoteAddress+':'+key;const entry=rate.get(k);if(entry&&entry.until>t){if(++entry.count>limit)fail(429,'Too many requests; try again later')}else rate.set(k,{count:1,until:t+60000})}
 function sid(req){return /(?:^|;\s*)zumpon_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1]||''}
 function session(s,req){const ss=s.sessions.find(x=>x.hash===digest(sid(req))&&x.expires>Date.now());return ss&&s.users.find(u=>u.id===ss.userId)}
 function required(s,req,role){const u=session(s,req);if(!u)fail(401,'Sign in first');if(role&&u.role!==role)fail(403,'Access denied');return u}
 function cookie(res,t,age=86400){res.setHeader('Set-Cookie','zumpon_session='+t+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secureCookies?'; Secure':''))}
 function login(s,req,res,u){const t=token();s.sessions=s.sessions.filter(x=>x.expires>Date.now()&&x.hash!==digest(sid(req)));s.sessions.push({hash:digest(t),userId:u.id,expires:Date.now()+86400000});cookie(res,t);return {user:safeUser(u)}}
 const methods=['GET','POST','PUT','DELETE'];
 return async function handle(req,res,url,json,getBody){
  const route=url.pathname,method=req.method;if(!methods.includes(method))fail(405,'Method not allowed');
  
//   if(method!=='GET'){if(req.headers.origin&&req.headers.origin!==('http://'+req.headers.host)&&req.headers.origin!==('https://'+req.headers.host))fail(403,'Origin not allowed');if(method!=='DELETE'&&!String(req.headers['content-type']).startsWith('application/json'))fail(415,'JSON required')}

if (method !== 'GET') {
  const origin = req.headers.origin;

  // Validate browser requests against explicitly trusted origins.
  if (origin) {
    let normalizedOrigin;

    try {
      normalizedOrigin = new URL(origin).origin;
    } catch {
      fail(403, 'Invalid origin');
    }

    if (!trustedOrigins.has(normalizedOrigin)) {
      fail(403, 'Origin not allowed');
    }
  }

  if (
    method !== 'DELETE' &&
    !String(req.headers['content-type'] || '').startsWith('application/json')
  ) {
    fail(415, 'JSON required');
  }
}
  
  
  const b=method==='POST'||method==='PUT'||method==='DELETE'?await getBody(req):{};if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'Invalid body');
  if(route.startsWith('/api/auth/')){
   const action=route.split('/').pop();
   if(action==='me'&&method==='GET'){const u=session(store.read(),req);return json(res,200,{user:u?safeUser(u):null})}
   if(method!=='POST')fail(405,'Method not allowed');throttle(req,'auth',20);
   if(action==='logout'){store.write(s=>{s.sessions=s.sessions.filter(x=>x.hash!==digest(sid(req)))});cookie(res,'',0);return json(res,200,{ok:true})}
   if(action==='signup')return json(res,201,store.write(s=>{if(!email(b.email)||!str(b.name,100)||!passwordOk(b.password))fail(400,'Enter valid name, email and password (8+ characters)');if(s.users.some(u=>u.email===norm(b.email)))fail(409,'Email already registered');const u={id:id(),name:b.name.trim(),email:norm(b.email),role:'customer',joined:now(),...hashPassword(b.password),profile:{name:b.name.trim(),phone:''},addresses:[]};s.users.push(u);return login(s,req,res,u)}));
   if(action==='vendor-register')return json(res,201,store.write(s=>{if(!email(b.email)||!str(b.contactName,100)||!str(b.shopName,100)||!passwordOk(b.password)||!/^\d{10}$/.test(b.phone)||!str(b.city,100)||!str(b.state,100)||typeof b.gstin!=='string'||(b.gstin&&!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(b.gstin)))fail(400,'Enter valid business details, phone, email and password');if(s.users.some(u=>u.email===norm(b.email)))fail(409,'Email already registered; use a separate business account');const u={id:id(),email:norm(b.email),name:b.contactName.trim(),role:'vendor',joined:now(),...hashPassword(b.password),profile:{name:b.contactName.trim(),phone:b.phone},addresses:[]};s.users.push(u);s.vendors.push({id:id(),userId:u.id,shopName:b.shopName.trim(),contactName:b.contactName.trim(),phone:b.phone,city:b.city.trim(),state:b.state.trim(),gstin:b.gstin,description:'',status:'Pending',note:'',joined:now(),media:[]});return login(s,req,res,u)}));
   if(action==='vendor-login')return json(res,200,store.write(s=>{const u=s.users.find(x=>x.email===norm(b.email)&&x.role==='vendor');if(!u||!validPassword(u,b.password))fail(401,'Vendor email or password is incorrect');return login(s,req,res,u)}));
   if(action==='login')return json(res,200,store.write(s=>{const u=s.users.find(x=>x.email===norm(b.email));if(!u||!validPassword(u,b.password))fail(401,'Email or password is incorrect');return login(s,req,res,u)}));
   if(action==='forgot'){
    if(!email(b.email))fail(400,'Enter valid email');if(!developmentReset&&!mailWebhook)fail(503,'Password reset email service is not configured');
    const result=store.write(s=>{const u=s.users.find(x=>x.email===norm(b.email));if(!u)return null;const t=token();s.resets=s.resets.filter(x=>x.expires>Date.now()&&x.userId!==u.id);s.resets.push({hash:digest(t),userId:u.id,expires:Date.now()+900000});return {email:u.email,token:t}});
    if(result&&mailWebhook){try{const r=await fetch(mailWebhook,{method:'POST',headers:{'Content-Type':'application/json',...(mailSecret?{Authorization:'Bearer '+mailSecret}:{})},body:JSON.stringify({to:result.email,subject:'Reset your Zumpon password',text:'Reset within 15 minutes: '+publicUrl.replace(/\/$/,'')+'/reset-password/?token='+result.token}),signal:AbortSignal.timeout(7000)});if(!r.ok)throw Error()}catch{console.error('Reset delivery failed')}}return json(res,200,{ok:true,...(developmentReset&&result?{testToken:result.token}:{})})
   }
   if(action==='reset'){store.write(s=>{const r=s.resets.find(x=>x.hash===digest(b.token)&&x.expires>Date.now());if(!r||!passwordOk(b.password))fail(400,'Invalid or expired reset link');const u=s.users.find(x=>x.id===r.userId);Object.assign(u,hashPassword(b.password));s.resets=s.resets.filter(x=>x.userId!==u.id);s.sessions=s.sessions.filter(x=>x.userId!==u.id)});cookie(res,'',0);return json(res,200,{ok:true})}
   fail(404,'Unknown account action')
  }
  if(route.startsWith('/api/vendor/')){
   const kind=route.split('/')[3];const getVendor=s=>{const u=required(s,req,'vendor'),v=s.vendors.find(v=>v.userId===u.id);if(!v)fail(403,'Vendor record missing');return v};
   const approved=v=>{if(v.status!=='Approved')fail(403,'Your vendor account must be approved')};
   const view=(s,v)=>{const products=s.products.filter(p=>p.vendorId===v.id),orders=s.orders.filter(o=>o.items.some(i=>i.vendorId===v.id)).map(o=>{const items=o.items.filter(i=>i.vendorId===v.id).map(({id,name,sku,qty,price,size,color})=>({id,name,sku,qty,price,size,color}));return {id:o.id,date:o.date,status:o.status,payment:o.payment,items,gross:Math.round(items.reduce((n,i)=>n+i.qty*i.price,0)*100)/100}});return {vendor:vendorSummary(s,v),products,orders,categories:publicCatalogue(s),brands:s.brands.filter(b=>b.status==='Active').map(({id,name})=>({id,name})),media:s.media.filter(m=>(v.media||[]).includes(m.url))}};
   if(kind==='state'&&method==='GET'){const s=store.read();return json(res,200,view(s,getVendor(s)))}
   if(kind==='media'&&method==='POST'){throttle(req,'vendor-media',20);const v=getVendor(store.read());approved(v);const asset=decodeMedia(b);if(!['image/png','image/jpeg','image/webp'].includes(asset.mime))fail(400,'Use PNG, JPEG or WebP product images');return json(res,201,store.putAsset(asset,v.id))}
   if(kind==='profile'&&method==='PUT')return json(res,200,store.write(s=>{const v=getVendor(s);if(v.status==='Suspended')fail(403,'Account suspended');if(!str(b.contactName,100)||!/^\d{10}$/.test(b.phone)||typeof b.description!=='string'||b.description.length>600)fail(400,'Invalid contact details');Object.assign(v,{contactName:b.contactName.trim(),phone:b.phone,description:b.description.trim()});return view(s,v)}));
   if(kind==='products'&&['PUT','DELETE'].includes(method))return json(res,200,store.write(s=>{const v=getVendor(s);approved(v);const old=b.id?s.products.find(p=>p.id===b.id):null;if(b.id&&(!old||old.vendorId!==v.id))fail(404,'Product not found');const before=snapshotRoutes(s);if(method==='DELETE'){if(!old)fail(404,'Product not found');if(s.orders.some(o=>o.items.some(i=>i.id===old.id)))fail(409,'Order history exists; archive product instead');adminChange(s,'products',{id:old.id},true)}else{if(!['Draft','Pending'].includes(b.moderation))fail(400,'Choose draft or submit for review');if(!s.categories.some(c=>c.id===b.categoryId&&publicCatalogue(s).some(x=>x.id===c.id)))fail(400,'Select an active category');if(b.brandId&&!s.brands.some(x=>x.id===b.brandId&&x.status==='Active'))fail(400,'Select an active brand');if(!b.image||!(v.media||[]).includes(b.image))fail(400,'Upload your own product image first');if(!old&&s.products.filter(p=>p.vendorId===v.id).length>=500)fail(400,'Vendor listing limit reached');adminChange(s,'products',{...b,id:old?.id,status:'Draft',tile:0,seo:{},tag:'New arrival'},false);const saved=old?s.products.find(p=>p.id===old.id):s.products.at(-1);Object.assign(saved,{vendorId:v.id,status:'Draft',moderation:b.moderation,reviewNote:''})}assertRoutes(s);recordRedirects(s,before);return view(s,v)}));
   if(kind==='stock'&&method==='PUT')return json(res,200,store.write(s=>{const v=getVendor(s);approved(v);const p=s.products.find(p=>p.id===b.id&&p.vendorId===v.id);if(!p)fail(404,'Product not found');if(!Number.isInteger(b.stock)||!num(b.stock,0,1e6))fail(400,'Invalid stock');p.stock=b.stock;return view(s,v)}));
   if(kind==='archive'&&method==='PUT')return json(res,200,store.write(s=>{const v=getVendor(s);approved(v);const p=s.products.find(p=>p.id===b.id&&p.vendorId===v.id);if(!p)fail(404,'Product not found');p.status='Draft';p.moderation='Draft';return view(s,v)}));
   fail(404,'Unknown vendor action')
  }
  if(route.startsWith('/api/admin/')){
   const kind=route.split('/')[3];if(method==='GET'&&kind==='state'){const s=store.read();required(s,req,'admin');return json(res,200,adminView(s))}
   if(kind==='media'&&method==='POST'){required(store.read(),req,'admin');return json(res,201,store.putAsset(decodeMedia(b)))}
   if(method!=='PUT'&&method!=='DELETE')fail(405,'Method not allowed');
   return json(res,200,store.write(s=>{required(s,req,'admin');const before=snapshotRoutes(s);if(kind==='vendors'){if(method!=='PUT')fail(405,'Method not allowed');const v=s.vendors.find(v=>v.id===b.id);if(!v||!['Pending','Approved','Rejected','Suspended'].includes(b.status)||typeof b.note!=='string'||b.note.length>500)fail(400,'Invalid vendor decision');v.status=b.status;v.note=b.note.trim()}else if(kind==='vendor-products'){if(method!=='PUT')fail(405,'Method not allowed');const p=s.products.find(p=>p.id===b.id&&p.vendorId);if(!p||!['Approved','Rejected','Pending','Draft'].includes(b.moderation)||typeof b.note!=='string'||b.note.length>500)fail(400,'Invalid listing decision');if(b.moderation==='Approved'&&(!p.image||!s.vendors.some(v=>v.id===p.vendorId&&v.status==='Approved')))fail(409,'Approve vendor and add product image first');p.moderation=b.moderation;p.status=b.moderation==='Approved'?'Active':'Draft';p.reviewNote=b.note.trim()}else if(kind==='site'){if(method!=='PUT')fail(405,'Method not allowed');changeSite(s,b)}else if(kind==='settings'){if(method!=='PUT'||!str(b.name,80)||!(b.email===''||email(b.email))||!num(b.shippingFee,0,100000)||typeof b.pinPrefixes!=='string'||!/^\d{0,6}(,\s*\d{1,6})*$/.test(b.pinPrefixes)||typeof b.codEnabled!=='boolean'||typeof b.maintenance!=='boolean')fail(400,'Invalid settings');s.settings={...s.settings,name:b.name,email:b.email,shippingFee:b.shippingFee,pinPrefixes:b.pinPrefixes,codEnabled:b.codEnabled,maintenance:b.maintenance};s.site.name=b.name;s.site.email=b.email}else adminChange(s,kind,b,method==='DELETE');assertRoutes(s);recordRedirects(s,before);return adminView(s)}))
  }
  if(route==='/api/store'&&method==='GET'){const s=store.read();return json(res,200,{settings:publicSettings(s.settings),categories:publicCatalogue(s),banners:s.banners.filter(x=>x.status==='Active'),chrome:publicChrome(s),urls:routes(s),homeSeo:seoFor(s,routes(s).find(r=>r.key==='system:home'))})}
  if(route==='/api/resolve'&&method==='GET'){const s=store.read(),r=resolvePath(s,url.searchParams.get('path')||'/');if(!r)fail(404,'Page not found');return json(res,200,{route:r,seo:seoFor(s,r),record:r.type==='product'?publicProduct(s,routeRecord(s,r)):routeRecord(s,r)})}
  if(route==='/api/products'&&method==='GET'){const s=store.read(),q=norm(url.searchParams.get('q')),cat=url.searchParams.get('category');return json(res,200,s.products.filter(p=>available(s,p)&&(!cat||cat===p.category)&&norm(p.name+' '+p.category).includes(q)).map(p=>viewProduct(s,p)))}
  if(route.startsWith('/api/products/')&&method==='GET'){const s=store.read(),p=s.products.find(p=>(p.id===route.split('/').pop()||p.slug===route.split('/').pop())&&available(s,p));if(!p)fail(404,'Product not found');return json(res,200,viewProduct(s,p))}
  if(route==='/api/basket'&&method==='GET'){const s=store.read(),u=required(s,req,'customer');return json(res,200,u.basket||{cart:{},wish:[]})}
  if(route==='/api/basket'&&method==='PUT')return json(res,200,store.write(s=>{const u=required(s,req,'customer');if(!b.cart||typeof b.cart!=='object'||Array.isArray(b.cart)||Object.keys(b.cart).length>60||!Array.isArray(b.wish)||b.wish.length>500)fail(400,'Invalid basket');const cart={};for(const [k,v] of Object.entries(b.cart)){const [pid,size,color]=k.split('|');const p=s.products.find(p=>p.id===pid&&available(s,p));if(p&&p.sizes.includes(size)&&p.colors.some(c=>c.name===color)&&Number.isInteger(v)&&v>0&&v<=10)cart[k]=v}const wish=[...new Set(b.wish.filter(pid=>s.products.some(p=>p.id===pid&&available(s,p))))];u.basket={cart,wish};return u.basket}));
  if(route==='/api/dashboard'&&method==='GET'){const s=store.read(),u=required(s,req,'customer');return json(res,200,{profile:u.profile,addresses:u.addresses,orders:userOrders(s,u)})}
  if(route==='/api/dashboard'&&method==='PUT')return json(res,200,store.write(s=>{const u=required(s,req,'customer');if(!str(b.profile?.name,100)||typeof b.profile.phone!=='string'||!/^\d{0,10}$/.test(b.profile.phone)||!Array.isArray(b.addresses)||b.addresses.length>20||!b.addresses.every(a=>str(a.id,80)&&str(a.label,80)&&str(a.name,100)&&str(a.street,250)&&str(a.city,100)&&str(a.state,100)&&/^[1-9]\d{5}$/.test(a.pin)&&/^\d{0,10}$/.test(a.phone||'')))fail(400,'Invalid profile or addresses');u.profile={name:b.profile.name,phone:b.profile.phone};u.name=b.profile.name;u.addresses=b.addresses.map(a=>({id:a.id,label:a.label,name:a.name,street:a.street,city:a.city,state:a.state,pin:a.pin,phone:a.phone||'',isDefault:!!a.isDefault}));return {profile:u.profile,addresses:u.addresses,orders:userOrders(s,u)}}));
  if(route==='/api/delivery'&&method==='GET'){const s=store.read(),pin=url.searchParams.get('pin')||'';return json(res,200,{available:pinOk(s,pin),shipping:s.settings.shippingFee})}
  if((route==='/api/quote'||route==='/api/orders')&&method==='POST'){
   const quote=s=>{if(!Array.isArray(b.items)||!b.items.length||b.items.length>60)fail(400,'Invalid cart');const totals={},keys=new Set();let subtotal=0;const items=b.items.map(i=>{const p=s.products.find(p=>p.id===i.id&&available(s,p));const key=i.id+'|'+i.size+'|'+i.color;if(!p||!p.sizes.includes(i.size)||!p.colors.some(c=>c.name===i.color)||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>10||keys.has(key))fail(400,'Invalid product or quantity');keys.add(key);totals[p.id]=(totals[p.id]||0)+i.quantity;if(totals[p.id]>p.stock)fail(409,'Insufficient stock for '+p.name);subtotal+=p.price*i.quantity;return {id:p.id,vendorId:p.vendorId||null,name:p.name,sku:p.sku,tile:p.tile,qty:i.quantity,price:p.price,size:i.size,color:i.color}});subtotal=Math.round(subtotal*100)/100;let discount=0;const code=String(b.coupon||'').trim().toUpperCase();if(code){const c=s.coupons.find(c=>c.code===code&&c.status==='Active');if(!c||subtotal<c.min)fail(400,'Coupon not available for this basket');discount=Math.min(subtotal,c.type==='Percent'?Math.round(subtotal*c.value)/100:c.value)}const shipping=s.settings.shippingFee;return {items,totals,subtotal,discount,shipping,total:Math.round((subtotal-discount+shipping)*100)/100,coupon:code}};
   if(route==='/api/quote')return json(res,200,quote(store.read()));
   return json(res,201,store.write(s=>{const u=required(s,req,'customer');if(s.settings.maintenance)fail(503,'Store is temporarily unavailable');const c=b.customer||{};if(!str(c.name,100)||!email(c.email)||!str(c.address,240)||!str(c.city,80)||!str(c.state,80)||!/^\d{10}$/.test(c.phone)||!pinOk(s,c.pin))fail(400,'Enter valid serviceable delivery details');
   if(c.payment!=='cod'||!s.settings.codEnabled)fail(400,'Selected payment method unavailable');if(!str(b.requestId,100))fail(400,'Missing checkout reference');const repeat=s.orders.find(o=>o.requestId===b.requestId&&o.customerId===u.id);if(repeat)return repeat;const q=quote(s);for(const p of s.products)if(q.totals[p.id])p.stock-=q.totals[p.id];const order={id:'ZUM-'+randomBytes(6).toString('hex').toUpperCase(),requestId:b.requestId,customerId:u.id,customer:c.name,shippingAddress:{name:c.name,email:c.email,address:c.address,locality:String(c.locality||'').slice(0,100),city:c.city,state:c.state,pin:c.pin,phone:c.phone},date:now().slice(0,10),createdAt:now(),items:q.items,subtotal:q.subtotal,discount:q.discount,shipping:q.shipping,total:q.total,coupon:q.coupon,status:'Pending',payment:'Pending',tracking:''};s.orders.unshift(order);if(u.basket)u.basket.cart={};return order}));
  }
  if(route==='/api/support'&&method==='POST'){throttle(req,'support',10);return json(res,201,store.write(s=>{if(!str(b.name,100)||!email(b.email)||!str(b.topic,100)||!str(b.message,2000))fail(400,'Enter valid support details');const t={id:'TKT-'+randomBytes(5).toString('hex').toUpperCase(),name:b.name,email:norm(b.email),topic:b.topic,order:String(b.order||'').slice(0,80),message:b.message,status:'Open',date:now()};s.tickets.unshift(t);return {id:t.id}}))}
  if(route==='/api/newsletter'&&method==='POST'){throttle(req,'newsletter',10);if(!email(b.email))fail(400,'Enter valid email');store.write(s=>{if(!s.newsletter.some(x=>x.email===norm(b.email)))s.newsletter.push({email:norm(b.email),date:now()})});return json(res,200,{ok:true})}
  if(route==='/api/reviews'&&method==='POST')return json(res,201,store.write(s=>{const u=required(s,req,'customer'),p=s.products.find(p=>p.id===b.productId);if(!p||!Number.isInteger(b.rating)||!num(b.rating,1,5)||!str(b.headline,100)||!str(b.comment,1500))fail(400,'Invalid review');if(!s.orders.some(o=>o.customerId===u.id&&o.status==='Delivered'&&o.items.some(i=>i.id===p.id)))fail(403,'Only delivered-order customers can review this product');if(s.reviews.some(r=>r.userId===u.id&&r.productId===p.id))fail(409,'Review already submitted');s.reviews.push({id:id(),userId:u.id,customer:u.name,productId:p.id,product:p.name,rating:b.rating,headline:b.headline,comment:b.comment,status:'Pending'});return {ok:true}}));
  fail(404,'Endpoint not found')
 }
}
