import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {openStore} from './database.js';
import {createStoreApi,bootstrapAdmin} from './store-api.js';
import {renderListing,renderBlog,renderBrands,renderPage,enhanceShell,notFound,maintenance,sitemap,robots} from './category-pages.js';
import {resolvePath,routes,utilityKeys,productPath,availableProduct,categoryActive,categoryPath} from '../src/siteModel.js';
import {productUrl} from '../src/categoryContent.js';
import {infoTitles} from '../src/storePolicies.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.ico':'image/x-icon','.webp':'image/webp'};
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function getBody(req){let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>(['/api/admin/media','/api/vendor/media'].includes(req.url)?3*1024*1024:128*1024))throw Object.assign(new Error('Request too large'),{status:413});chunks.push(chunk);}try{return JSON.parse(Buffer.concat(chunks).toString());}catch{throw Object.assign(new Error('Invalid JSON'),{status:400});}}
export function createServer({dbPath,developmentReset=process.env.DEV_RESET==='1',secureCookies=process.env.SECURE_COOKIES==='1',admin}={}){if(process.env.NODE_ENV==='production'&&developmentReset)throw Error('DEV_RESET must be disabled in production');const store=openStore(dbPath);bootstrapAdmin(store,admin);const api=createStoreApi(store,{developmentReset,secureCookies});const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Frame-Options','DENY');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname.startsWith('/api/'))return await api(req,res,url,json,getBody);
    if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
    const deliver=(status,body,type='text/html; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:body)};
    const pth=url.pathname;
    if(pth==='/robots.txt')return deliver(200,robots(),'text/plain; charset=utf-8');
    if(pth==='/sitemap.xml')return deliver(200,sitemap(store.read()),'application/xml; charset=utf-8');
    const asset=/^\/media\/([a-f0-9]{64})$/.exec(pth);
    if(asset){const row=store.getAsset(asset[1]);return row?deliver(200,Buffer.from(row.bytes),row.mime):deliver(404,'Not found','text/plain')}
    if(pth==='/site-chrome.css'){try{return deliver(200,await readFile(path.join(root,'src','site-chrome.css')),mime['.css'])}catch{return deliver(404,'Not found','text/plain')}}
    if(['/category-pages.css','/cms-contact.js','/favicon.png','/images/zumpon-logo.webp','/images/zumpon-favicon.webp'].includes(pth)||/^\/images\/[a-z0-9-]+\.png$/.test(pth)){
      try{return deliver(200,await readFile(path.join(root,'public',pth.slice(1))),mime[path.extname(pth)])}catch{return deliver(404,'Not found','text/plain')}
    }
    if(/^\/assets\/[a-zA-Z0-9_.-]+$/.test(pth)){try{return deliver(200,await readFile(path.join(root,'dist',pth.slice(1))),mime[path.extname(pth)]||'application/octet-stream')}catch{return deliver(404,'Not found','text/plain')}}
    const s=store.read(),canonicalPath=pth==='/'?'/':pth.replace(/\/+$/,'')+'/',r=resolvePath(s,canonicalPath);
    const redirect=target=>{res.writeHead(301,{Location:target+url.search});res.end()};
    if(!r){
      let dest=routes(s).find(x=>x.key===s.redirects[canonicalPath])?.path;
      const c=/^\/category\/([a-z0-9-]+)\/$/.exec(canonicalPath),p=/^\/product\/([a-z0-9-]+)\/$/.exec(canonicalPath),i=/^\/info\/([a-z]+)\/$/.exec(canonicalPath);
      if(!dest&&c){dest=({all:'/shop/','new-arrivals':'/new-arrivals/',sale:'/sale/'})[c[1]];const row=s.categories.find(x=>!x.parentId&&x.slug===c[1]&&categoryActive(x,s.categories));if(!dest&&row)dest=categoryPath(row,s.categories)}
      if(!dest&&p){const row=s.products.find(x=>x.id===p[1]&&availableProduct(x,s));if(row)dest=productPath(row)}
      if(!dest&&i){const row=s.pages.find(x=>x.systemKey===i[1]&&x.status==='Active');if(row)dest='/'+row.slug+'/'}
      if(dest)return redirect(dest);
      const result=notFound(s);return deliver(result.status,result.html);
    }
    if(pth!==canonicalPath)return redirect(r.path);
    let result;
    if(s.settings.maintenance&&(r.type==='product'||r.type==='category'||r.type==='brand'||['home','all','new','sale'].includes(r.id)))result=maintenance(s,r);
    else if(r.type==='category'||r.type==='brand'||['all','new','sale'].includes(r.id))result=renderListing(s,r,url.searchParams);
    else if(['blog','blogCategory'].includes(r.type)||r.id==='blog')result=renderBlog(s,r);
    else if(r.id==='brands')result=renderBrands(s,r);
    else if(r.type==='page')result=renderPage(s,r);
    else {try{return deliver(200,enhanceShell(await readFile(path.join(root,'dist','index.html'),'utf8'),s,r))}catch(err){console.error(err);return deliver(503,'Build frontend first: npm run build','text/plain; charset=utf-8')}}
    return deliver(result.status,result.html);
  }catch(err){if(!err.status)console.error(err);json(res,err.status||500,{error:err.status?err.message:'Server error'});}
});server.on('close',()=>store.close());return server;}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const port=Number(process.env.PORT)||3001;createServer().listen(port,()=>console.log('Zumpon API: http://localhost:'+port));}
