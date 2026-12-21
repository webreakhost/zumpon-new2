import {slugify,categorySlug as oldSlug,contentFor} from './categoryContent.js';
import {infoTitles,policies,storeDetails,supportFaqs} from './storePolicies.js';
export const DEFAULT_LOGO='/images/zumpon-logo.webp';
export const DEFAULT_FAVICON='/images/zumpon-favicon.webp';
export const SLUG=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SYSTEM=[
 ['home','/','Home'],['all','/shop/','Shop all'],['new','/new-arrivals/','New arrivals'],['sale','/sale/','Sale'],['blog','/blog/','Blog'],['brands','/brands/','Brands'],
 ['cart','/cart/','Cart'],['checkout','/checkout/','Checkout'],['wishlist','/wishlist/','Wishlist'],['account','/account/','My account'],['login','/login/','Sign in'],['signup','/signup/','Sign up'],['forgot','/forgot-password/','Forgot password'],['reset','/reset-password/','Reset password'],['admin','/admin/','Admin'],['vendor','/vendor/','Sell on Zumpon'],['vendor-register','/vendor/register/','Vendor registration'],['vendor-login','/vendor/login/','Vendor login'],['vendor-dashboard','/vendor/dashboard/','Vendor dashboard']
];
export const utilityKeys=new Set(['cart','checkout','wishlist','account','login','signup','forgot','reset','admin','vendor','vendor-register','vendor-login','vendor-dashboard']);
export const pageSlugs={about:'about-us',contact:'contact-us',support:'support',faq:'faq',delivery:'shipping-delivery',returns:'return-exchange-policy',refund:'refund-policy',cancellation:'cancellation-policy',payments:'payment-policy',warranty:'warranty',privacy:'privacy-policy',terms:'terms-and-conditions',cookies:'cookie-policy',grievance:'grievance-redressal'};
const blankSeo={metaTitle:'',metaDescription:'',ogTitle:'',ogDescription:'',ogImage:'',noindex:false};
export function seedCMS(s){
 let changed=false;const set=(k,v)=>{if(s[k]===undefined){s[k]=v;changed=true}};
 set('blogCategories',[{id:'blog-fashion',name:'Fashion',slug:'fashion',status:'Active',description:'Style ideas for everyday outfits.',seo:{} }]);
 set('blogs',[{id:'blog-guide',title:'How to Choose Jeans for Everyday Wear',slug:'how-to-choose-jeans',categoryId:'blog-fashion',status:'Active',description:'A practical guide to picking a denim fit, wash and size.',body:'Start with how you want your jeans to fit. Compare straight, relaxed and wide-leg cuts.\n\nMeasure your waist and inseam and compare the product size details. Think about your preferred footwear and hem length.\n\nCheck fabric and washing instructions before purchasing. Build outfits around comfortable pieces you already own.',author:'Zumpon Editorial',image:'',publishedAt:'',updatedAt:'',seo:{}}]);
 set('vendors',[]);set('brands',[]);set('redirects',{});set('media',[]);
 if(!s.hierarchySeeded){for(const [id,name,slug,parentId] of [['cat-men','Men','men',''],['cat-men-jeans','Men’s Jeans','jeans','cat-men'],['cat-men-baggy','Baggy Jeans','baggy','cat-men-jeans'],['cat-women','Women','women',''],['cat-kids','Kids','kids','']])if((!parentId||s.categories.some(c=>c.id===parentId))&&!s.categories.some(c=>c.id===id||(!parentId&&!c.parentId&&(c.slug||slugify(c.name))===slug)))s.categories.push({id,name,slug,parentId,status:'Active'});s.hierarchySeeded=true;changed=true}
 set('pages',Object.entries(infoTitles).map(([key,title])=>({id:'page-'+key,systemKey:key,title,slug:pageSlugs[key]||slugify(title),description:policies[key]?.intro||(key==='about'?'Discover Zumpon, a destination for fashion, lifestyle and everyday essentials.':key==='contact'?'Contact the Zumpon support team with questions about your order or shopping experience.':key==='faq'?'Answers to common questions about shopping at Zumpon.':'Find help with ordering, delivery, returns and your account.'),body:policies[key]?policies[key].sections.map(([h,t])=>h+'\n'+t).join('\n\n')+(policies[key].pending?.length?'\n\nPending store approval\n'+policies[key].pending.join(' · '):''):key==='about'?'Zumpon brings fashion, lifestyle, electronics and everyday essentials together in one cheerful shopping experience. Browse our collections and compare product details to find what suits you.':'',status:'Active',seo:{noindex:!!policies[key]},policyDraft:!!policies[key]})));
 if(!s.site){s.site={name:'Zumpon',logo:DEFAULT_LOGO,favicon:DEFAULT_FAVICON,topText:'Shopping feels good at Zumpon',topLeft:'Fashion, lifestyle & more',tagline:'Fashion, lifestyle and everyday essentials that bring a little joy to your life.',copyright:'Zumpon. All rights reserved.',accent:'#dc2675',footerBg:'#382638',email:'',phone:'',address:'',socials:[],navMode:'auto',nav:[],footerMode:'auto',footer:[],seo:{home:{metaTitle:'Zumpon | Fashion, Lifestyle & More',metaDescription:'Shop fashion, lifestyle, electronics and everyday finds with Zumpon.'},all:{metaTitle:'Shop All Products | Zumpon',metaDescription:'Browse clothing, bags, electronics, beauty and other everyday products at Zumpon.'},new:{metaTitle:'New Arrivals | Zumpon',metaDescription:'Discover new products and everyday finds at Zumpon.'},sale:{metaTitle:'Sale & Offers | Zumpon',metaDescription:'Browse currently discounted products at Zumpon.'},blog:{metaTitle:'Zumpon Blog | Shopping & Style Guides',metaDescription:'Explore shopping tips, fashion ideas and helpful guides from Zumpon.'},brands:{metaTitle:'Shop by Brand | Zumpon',metaDescription:'Browse available brands and their product collections.'}}};changed=true}
 if(!s.brandingSeeded){if(!s.site.logo)s.site.logo=DEFAULT_LOGO;if(!s.site.favicon)s.site.favicon=DEFAULT_FAVICON;s.brandingSeeded=true;changed=true}
 // Preserve old category/product IDs and inventory. Add a parent field and descriptive slugs on migration.
 for(const c of s.categories){if(!c.slug){c.slug=oldSlug(c);changed=true}if(c.parentId===undefined){c.parentId='';changed=true}}
 const used=new Set(s.products.filter(p=>p.slug).map(p=>p.slug));
 for(const p of s.products){if(!p.slug){let a=slugify(p.name)||p.id,b=a,n=2;while(used.has(b))b=a+'-'+n++;p.slug=b;used.add(b);changed=true}if(p.categoryId===undefined){p.categoryId=s.categories.find(c=>c.name===p.category)?.id||'';changed=true}if(p.brandId===undefined){p.brandId='';changed=true}}
 return changed;
}
export function ancestors(c,cats){let list=[],seen=new Set();while(c){if(seen.has(c.id)||list.length>=32)throw Error('Invalid category hierarchy');seen.add(c.id);list.unshift(c);if(!c.parentId)break;c=cats.find(x=>x.id===c.parentId);if(!c)throw Error('Missing parent category')}return list}
export function categoryPath(c,cats){return '/'+ancestors(c,cats).map(c=>c.slug||slugify(c.name)).join('/')+'/'}
export function categoryActive(c,cats){try{return !!c&&ancestors(c,cats).every(x=>x.status==='Active')}catch{return false}}
export function productCategory(p,s){return s.categories.find(c=>c.id===p.categoryId)||s.categories.find(c=>c.name===p.category)}
export function availableProduct(p,s){return p.status==='Active'&&(!p.vendorId||(p.moderation==='Approved'&&s.vendors?.some(v=>v.id===p.vendorId&&v.status==='Approved')))&&categoryActive(productCategory(p,s),s.categories)}
export function productPath(p){return '/product/'+(p.slug||p.id)+'/'}
export function matchesCategory(p,c,s){try{return ancestors(productCategory(p,s),s.categories).some(x=>x.id===c.id)}catch{return false}}
export function routes(s,{includeDrafts=false}={}){
 const entries=SYSTEM.map(([id,path,title])=>({key:'system:'+id,type:'system',id,path,title,active:true,noindex:utilityKeys.has(id)}));
 const active=(r)=>includeDrafts||r.status==='Active';
 for(const c of s.categories){const a=categoryActive(c,s.categories);if(includeDrafts||a)entries.push({key:'category:'+c.id,type:'category',id:c.id,path:categoryPath(c,s.categories),title:c.name,active:a,noindex:!!c.seo?.noindex})}
 for(const p of s.products){const a=availableProduct(p,s);if(includeDrafts||a)entries.push({key:'product:'+p.id,type:'product',id:p.id,path:productPath(p),title:p.name,active:a,noindex:!!p.seo?.noindex})}
 for(const [kind,arr,prefix,title] of [['page',s.pages,'/','title'],['brand',s.brands,'/brand/','name'],['blogCategory',s.blogCategories,'/blog/category/','name'],['blog',s.blogs,'/blog/','title']]){
  for(const r of arr||[]){const a=r.status==='Active'&&(kind!=='blog'||s.blogCategories.some(c=>c.id===r.categoryId&&c.status==='Active'));if(includeDrafts||a)entries.push({key:kind+':'+r.id,type:kind,id:r.id,path:prefix+r.slug+'/',title:r[title],active:a,noindex:!!r.seo?.noindex||!!r.policyDraft})}
 }
 return entries;
}
export function resolvePath(s,path){return routes(s).find(r=>r.path===path)}
export function routeRecord(s,r){return r.type==='system'?null:({category:s.categories,product:s.products,page:s.pages,blog:s.blogs,brand:s.brands,blogCategory:s.blogCategories}[r.type]||[]).find(x=>x.id===r.id)}
export function seoFor(s,r){const row=routeRecord(s,r),site=s.site.name||'Zumpon';let defaults={...blankSeo,metaTitle:r.title+' | '+site,metaDescription:row?.description||'Explore '+r.title.toLowerCase()+' at '+site+'.'};if(r.type==='category')defaults={...defaults,...contentFor(row)};const input=r.type==='system'?s.site.seo?.[r.id]:row?.seo;for(const [k,v] of Object.entries(input||{}))if(v!==''&&v!==undefined)defaults[k]=v;return {...defaults,metaTitle:defaults.metaTitle||r.title+' | '+site,metaDescription:defaults.metaDescription||row?.description||r.title+' | '+site,noindex:!!(r.noindex||defaults.noindex),heading:defaults.heading||row?.title||row?.name||r.title}}
export function publicChrome(s){
 const registry=routes(s),map=new Map(registry.map(r=>[r.key,r]));
 const toLink=(item)=>{const dest=map.get(item.target);return dest?{label:item.label||dest.title,href:dest.path,key:dest.key}:null};
 const root=s.categories.filter(c=>!c.parentId&&categoryActive(c,s.categories));
 const autoNav=[{target:'system:new'},...root.map(c=>({target:'category:'+c.id})),{target:'system:all'},{target:'system:brands'},{target:'system:blog'},{target:'page:page-about'},{target:'page:page-contact'},{target:'system:vendor'},{target:'system:sale'}];
 const autoFooter=[{heading:'Explore',links:[...root.map(c=>({target:'category:'+c.id})),{target:'system:all'},{target:'system:brands'},{target:'system:blog'}]},{heading:'Customer care',links:['contact','support','faq','delivery','returns','refund','cancellation','payments','warranty'].map(k=>({target:'page:page-'+k}))},{heading:'Our company',links:[...['about','privacy','terms','cookies','grievance'].map(k=>({target:'page:page-'+k})),{target:'system:vendor'}]}];
 const nav=(s.site.navMode==='custom'?s.site.nav:autoNav).map(toLink).filter(Boolean).map(l=>{const entry=map.get(l.key);return {...l,children:entry.type==='category'?s.categories.filter(c=>c.parentId===entry.id&&categoryActive(c,s.categories)).map(c=>({label:c.name,href:categoryPath(c,s.categories)})):[]}});
 const footer=(s.site.footerMode==='custom'?s.site.footer:autoFooter).map(g=>({heading:g.heading,links:g.links.map(toLink).filter(Boolean)})).filter(g=>g.links.length);
 const {seo,nav:unusedNav,footer:unusedFooter,...appearance}=s.site;
 return {...appearance,nav,footer,helpHref:map.get('page:page-support')?.path||'/contact-us/'};
}
export function publicCatalogue(s){return s.categories.filter(c=>categoryActive(c,s.categories)).map(c=>({...c,path:categoryPath(c,s.categories)}))}
export function publicProduct(s,p){const c=productCategory(p,s);const {vendorId,moderation,reviewNote,...safe}=p;return {...safe,seller:s.vendors?.find(v=>v.id===vendorId)?.shopName||s.site.name,path:productPath(p),categoryPath:c?categoryPath(c,s.categories):'/shop/',brand:s.brands.find(b=>b.id===p.brandId&&b.status==='Active')?.name||''}}
