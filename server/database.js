import {seedCMS} from '../src/siteModel.js';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function openStore(filename=process.env.DB_PATH||path.join(root,'data','zumpon.sqlite')){
 if(filename!==':memory:')mkdirSync(path.dirname(path.resolve(filename)),{recursive:true,mode:0o700});
 const db=new DatabaseSync(filename);
 db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS store (id INTEGER PRIMARY KEY CHECK(id=1), document TEXT NOT NULL)');
 db.exec('CREATE TABLE IF NOT EXISTS media_assets (hash TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes BLOB NOT NULL)');
 const sample=JSON.parse(readFileSync(path.join(root,'src/products.json'),'utf8'));
 const initial={products:sample.map(p=>({...p,stock:30,status:'Active',reviewDemo:{distribution:{1:0,2:0,3:0,4:0,5:0},examples:[]}})),categories:[...new Set(sample.map(p=>p.category))].map((name,i)=>({id:'cat-'+i,name,status:'Active'})),banners:[{id:'banner-1',title:'Find your happy place.',description:'Fashion, everyday essentials and little things to love.',image:'hero-one.png',status:'Active'},{id:'banner-2',title:'New season. New favourites.',description:'Fresh denim, effortless layers and accessories.',image:'hero-two.png',status:'Active'}],coupons:[],reviews:[],orders:[],users:[],sessions:[],resets:[],tickets:[],newsletter:[],settings:{name:'Zumpon',email:'',currency:'INR',timezone:'Asia/Kolkata',maintenance:false,shippingFee:0,pinPrefixes:'',codEnabled:true}};
 db.prepare('INSERT OR IGNORE INTO store VALUES (1,?)').run(JSON.stringify(initial));
 const read=()=>JSON.parse(db.prepare('SELECT document FROM store WHERE id=1').get().document);
 function write(fn){db.exec('BEGIN IMMEDIATE');try{const state=read();const result=fn(state);db.prepare('UPDATE store SET document=? WHERE id=1').run(JSON.stringify(state));db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}
 write(s=>seedCMS(s));
 function putAsset(asset,vendorId){return write(s=>{db.prepare('INSERT OR IGNORE INTO media_assets VALUES (?,?,?)').run(asset.hash,asset.mime,asset.bytes);if(!s.media.some(m=>m.hash===asset.hash))s.media.push({hash:asset.hash,url:asset.url,name:asset.name,mime:asset.mime,size:asset.bytes.length});if(vendorId){const v=s.vendors.find(v=>v.id===vendorId&&v.status==='Approved');if(!v)throw Object.assign(Error('Vendor approval required'),{status:403});v.media=v.media||[];if(!v.media.includes(asset.url)){if(v.media.length>=100)throw Object.assign(Error('Vendor image limit reached'),{status:400});v.media.push(asset.url)}}return {url:asset.url,name:asset.name}})}
 function getAsset(hash){return db.prepare('SELECT mime,bytes FROM media_assets WHERE hash=?').get(hash)}
 return {read,write,putAsset,getAsset,close:()=>db.close()};
}
