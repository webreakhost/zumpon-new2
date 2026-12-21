import { randomUUID,createHash } from 'node:crypto';
import { slugify } from '../src/categoryContent.js';
import { routes,routeRecord,categoryPath,ancestors,SLUG,utilityKeys,DEFAULT_LOGO,DEFAULT_FAVICON } from '../src/siteModel.js';
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const text=(v,max,required=false)=>{if(v===undefined||v===null||v===''){if(required)fail(400,'Required text field missing');return ''}if(typeof v!=='string'||v.length>max||required&&!v.trim())fail(400,'Invalid text field');return v.trim()};
const slug=(value,fallback)=>{const v=text(value||slugify(fallback),100,true);if(!SLUG.test(v))fail(400,'Use a lowercase hyphenated URL slug');return v};
const status=v=>{if(!['Active','Draft'].includes(v))fail(400,'Invalid status');return v};
export function imageRef(s,v){v=text(v,300);if(!v)return '';if([DEFAULT_LOGO,DEFAULT_FAVICON].includes(v))return v;if(/^\/images\/[a-z0-9-]+\.png$/.test(v)&&['/images/hero-one.png','/images/hero-two.png','/images/products.png','/images/extra-products.png','/images/market-products.png','/images/colour-variants.png','/images/product-alternate.png'].includes(v))return v;if(/^\/media\/[a-f0-9]{64}$/.test(v)&&s.media.some(m=>m.url===v))return v;fail(400,'Select an uploaded image or a bundled image')}
export function cleanSeo(s,input={},old={}){
 if(!input||typeof input!=='object'||Array.isArray(input))fail(400,'Invalid SEO settings');const result={...old};
 for(const [k,max] of Object.entries({metaTitle:120,metaDescription:320,ogTitle:120,ogDescription:320,heading:160,description:600,guide:1500,metaKeywords:300}))if(Object.hasOwn(input,k))result[k]=text(input[k],max);
 if(Object.hasOwn(input,'ogImage'))result.ogImage=imageRef(s,input.ogImage);
 if(Object.hasOwn(input,'noindex')){if(typeof input.noindex!=='boolean')fail(400,'Invalid indexing option');result.noindex=input.noindex}
 if(Object.hasOwn(input,'faqs')){if(!Array.isArray(input.faqs)||input.faqs.length!==10)fail(400,'Provide exactly ten complete FAQs');result.faqs=input.faqs.map(f=>{if(!Array.isArray(f)||f.length!==2)fail(400,'Invalid FAQ');return [text(f[0],180,true),text(f[1],700,true)]})}
 return result;
}
const reservedRoots=new Set(['api','assets','media','images','product','category','brand','blog','info','favicon','robots','sitemap','admin','vendor','index','dist','shop','new-arrivals','sale','brands','cart','checkout','wishlist','account','login','signup','forgot-password','reset-password']);
export function assertRoutes(s){
 for(const c of s.categories){if(!c.parentId&&reservedRoots.has(c.slug))fail(400,'Reserved category slug');try{ancestors(c,s.categories)}catch{fail(400,'Category parent creates a cycle or invalid hierarchy')}}
 const seen=new Set();for(const r of routes(s,{includeDrafts:true})){if(seen.has(r.path))fail(409,'URL already exists: '+r.path);seen.add(r.path)}
 for(const p of s.pages)if(reservedRoots.has(p.slug))fail(400,'Reserved page slug');
 if(s.blogs.some(b=>b.slug==='category'))fail(400,'Reserved blog slug');
}
export function snapshotRoutes(s){return new Map(routes(s).map(r=>[r.key,r.path]))}
export function recordRedirects(s,before){
 const after=new Map(routes(s).map(r=>[r.key,r.path])),live=new Set(after.values());for(const [key,old] of before){const next=after.get(key);if(next&&old!==next)s.redirects[old]=key}
 // Redirect targets are stable route keys, not arbitrary URLs. A reused canonical path wins.
 for(const path of Object.keys(s.redirects))if(live.has(path)||!after.has(s.redirects[path]))delete s.redirects[path];
}
function ensureParent(s,item,old){const parentId=text(item.parentId??old?.parentId,100);if(parentId&&(!s.categories.some(c=>c.id===parentId)||parentId===old?.id))fail(400,'Select a valid parent category');return parentId}
export function changeCategory(s,item,remove){
 const old=s.categories.find(c=>c.id===item.id);
 if(remove){if(!old)fail(404,'Category not found');if(s.categories.some(c=>c.parentId===old.id)||s.products.some(p=>p.categoryId===old.id||(!p.categoryId&&p.category===old.name)))fail(409,'Reassign child categories and products before deleting');s.categories=s.categories.filter(c=>c.id!==old.id);return}
 const name=text(item.name,80,true),parentId=ensureParent(s,item,old),value={...old,id:old?.id||randomUUID(),name,slug:slug(item.slug||old?.slug,name),parentId,status:status(item.status),seo:cleanSeo(s,item.seo||{},old?.seo||{}),image:imageRef(s,item.image??old?.image)};
 if(s.categories.some(c=>c.id!==value.id&&c.parentId===parentId&&c.slug===value.slug))fail(409,'Category URL already used under this parent');
 if(old){s.categories=s.categories.map(c=>c.id===value.id?value:c);s.products=s.products.map(p=>p.categoryId===value.id||(!p.categoryId&&p.category===old.name)?{...p,category:name,categoryId:value.id}:p)}else s.categories.push(value);
}
export function productExtra(s,item,old){
 const category=s.categories.find(c=>c.id===item.categoryId)||(!item.categoryId&&s.categories.find(c=>c.name===item.category));
 if(!category)fail(400,'Select a valid category');const brandId=text(item.brandId??old?.brandId,100);if(brandId&&!s.brands.some(b=>b.id===brandId))fail(400,'Select a valid brand');
 return {categoryId:category.id,category:category.name,slug:slug(item.slug||old?.slug,item.name),brandId,image:imageRef(s,item.image??old?.image),seo:cleanSeo(s,item.seo||{},old?.seo||{})};
}
export function changeContent(s,kind,item,remove){
 const list=s[kind],old=list.find(x=>x.id===item.id);if(remove){if(!old)fail(404,'Record not found');if(old.systemKey)fail(409,'Built-in customer information page cannot be deleted; edit its content instead');if(kind==='brands'&&s.products.some(p=>p.brandId===old.id))fail(409,'Remove brand from products first');if(kind==='blogCategories'&&s.blogs.some(p=>p.categoryId===old.id))fail(409,'Reassign blogs first');s[kind]=list.filter(x=>x.id!==old.id);return}
 const titleKey=['pages','blogs'].includes(kind)?'title':'name',name=text(item[titleKey],160,true);
 const value={...old,id:old?.id||randomUUID(),[titleKey]:name,slug:slug(item.slug||old?.slug,name),status:status(item.status),description:text(item.description,600),seo:cleanSeo(s,item.seo||{},old?.seo||{}),image:imageRef(s,item.image??old?.image)};
 if(['pages','blogs'].includes(kind))value.body=text(item.body,24000);
 if(kind==='pages'&&old?.policyDraft){value.policyDraft=item.policyDraft!==false}
 if(kind==='blogs'){value.categoryId=text(item.categoryId,100,true);if(!s.blogCategories.some(x=>x.id===value.categoryId))fail(400,'Select a blog category');value.author=text(item.author,100)||s.site.name;value.updatedAt=new Date().toISOString();value.publishedAt=old?.publishedAt||(value.status==='Active'?value.updatedAt:'');if(value.status==='Active'&&!value.body)fail(400,'Published articles require content')}
 if(kind==='pages'&&value.status==='Active'&&!value.body&&!value.systemKey)fail(400,'Published pages require content');
 if(list.some(x=>x.id!==value.id&&x.slug===value.slug))fail(409,'URL slug already in use');if(old)s[kind]=list.map(x=>x.id===value.id?value:x);else list.push(value);
}
export function changeSite(s,b){
 const prev=s.site,site={...prev};for(const [k,max] of Object.entries({name:80,topText:180,topLeft:100,tagline:400,copyright:200,email:180,phone:60,address:500}))if(Object.hasOwn(b,k))site[k]=text(b[k],max,k==='name');
 for(const k of ['logo','favicon'])if(Object.hasOwn(b,k))site[k]=imageRef(s,b[k]);
 for(const k of ['accent','footerBg'])if(Object.hasOwn(b,k)){if(!/^#[a-f0-9]{6}$/i.test(b[k]))fail(400,'Invalid colour');site[k]=b[k]}
 const registry=new Set(routes(s,{includeDrafts:true}).map(r=>r.key));const cleanLinks=v=>{if(!Array.isArray(v)||v.length>60)fail(400,'Invalid menu links');return v.map(l=>{if(!registry.has(l.target))fail(400,'Choose a valid page from URL list');return {target:l.target,label:text(l.label,80)}})};
 for(const k of ['navMode','footerMode'])if(Object.hasOwn(b,k)){if(!['auto','custom'].includes(b[k]))fail(400,'Invalid menu mode');site[k]=b[k]}
 if(Object.hasOwn(b,'nav'))site.nav=cleanLinks(b.nav);
 if(Object.hasOwn(b,'footer')){if(!Array.isArray(b.footer)||b.footer.length>6)fail(400,'Maximum six footer groups');site.footer=b.footer.map(g=>({heading:text(g.heading,80,true),links:cleanLinks(g.links)}))}
 if(Object.hasOwn(b,'socials')){if(!Array.isArray(b.socials)||b.socials.length>8)fail(400,'Invalid social links');site.socials=b.socials.map(r=>{const url=text(r.url,300,true);try{if(new URL(url).protocol!=='https:')throw Error()}catch{fail(400,'Social links require HTTPS URLs')}return {label:text(r.label,80,true),url}})}
 if(Object.hasOwn(b,'seo')){site.seo={...prev.seo};for(const k of ['home','all','new','sale','blog','brands'])if(b.seo[k])site.seo[k]=cleanSeo(s,b.seo[k],prev.seo[k]||{})}
 s.site=site;s.settings.name=site.name;s.settings.email=site.email;
}
export function decodeMedia(item){
 const name=text(item.name,120,true);if(typeof item.data!=='string'||item.data.length>2_900_000)fail(413,'Image exceeds 2 MB');const m=/^data:image\/(png|jpeg|webp|x-icon|vnd.microsoft.icon);base64,([A-Za-z0-9+/=]+)$/.exec(item.data);if(!m)fail(400,'Upload PNG, JPEG, WebP or ICO');const bytes=Buffer.from(m[2],'base64');if(bytes.length>2*1024*1024||bytes.length<12)fail(400,'Invalid image size');const t=m[1],ok=t==='png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):t==='jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:t==='webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':bytes[0]===0&&bytes[1]===0&&bytes[2]===1&&bytes[3]===0;if(!ok)fail(400,'File signature does not match image type');const hash=createHash('sha256').update(bytes).digest('hex');return {hash,bytes,name,mime:'image/'+(t==='vnd.microsoft.icon'?'x-icon':t),url:'/media/'+hash}
}
