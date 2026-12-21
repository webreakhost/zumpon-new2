import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createServer} from './index.js';
const admin={email:'admin@example.test',password:'LocalAdmin123!'};
test('persistent full store: access control, auth, catalogue, pricing, stock, customer account, moderation and support',async()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'zumpon-'));const dbPath=path.join(dir,'test.sqlite');let server,base;
 async function start(){server=createServer({dbPath,developmentReset:true,admin});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port}
 async function stop(){await new Promise(r=>server.close(r))}
 async function req(route,method='GET',body,cookie='',status=200){const res=await fetch(base+'/api/'+route,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});const data=await res.json();assert.equal(res.status,status,route+': '+JSON.stringify(data));return {data,cookie:res.headers.get('set-cookie')?.split(';')[0]}}
 try{
 await start();
 await req('admin/state','GET',null,'',401);
 const {cookie:ac}=await req('auth/login','POST',admin);
 const {cookie:cc}=await req('auth/signup','POST',{name:'Sample',email:'customer@example.test',password:'Shopper123!'},'',201);
 await req('admin/state','GET',null,cc,403);
 await req('basket','PUT',{cart:{},wish:['pink-shirt']},cc);assert.deepEqual((await req('basket','GET',null,cc)).data.wish,['pink-shirt']);
 const state=(await req('admin/state','GET',null,ac)).data;
 const product=state.products[0];
 await req('admin/products','PUT',{...product,price:1000,originalPrice:1500,stock:3},ac);
 const items=[{id:product.id,size:product.sizes[0],color:product.colors[0].name,quantity:2,price:1}];
 await req('admin/coupons','PUT',{code:'HAPPY10',type:'Percent',value:10,min:100,status:'Active'},ac);
 await req('admin/settings','PUT',{...state.settings,shippingFee:50,pinPrefixes:'110',email:'support@example.test'},ac);
 assert.equal((await req('delivery?pin=110001')).data.available,true);
 assert.equal((await req('delivery?pin=999999')).data.available,false);
 const quote=(await req('quote','POST',{items,coupon:'HAPPY10'})).data;assert.equal(quote.total,1850);
 const payload={items,coupon:'HAPPY10',requestId:'test-checkout-1',customer:{name:'Sample',email:'customer@example.test',address:'Example address',city:'Delhi',state:'Delhi',phone:'9999999999',pin:'110001',payment:'cod'}};
 await req('orders','POST',payload,'',401);
 const order=(await req('orders','POST',payload,cc,201)).data;assert.equal(order.total,1850);
 assert.equal((await req('orders','POST',payload,cc,201)).data.id,order.id);
 await req('orders','POST',{...payload,requestId:'test-checkout-2'},cc,409);
 assert.equal((await req('products/'+product.id)).data.stock,1);
 const {cookie:other}=await req('auth/signup','POST',{name:'Other',email:'other@example.test',password:'Shopper123!'},'',201);
 assert.equal((await req('dashboard','GET',null,other)).data.orders.length,0);
 await req('dashboard','PUT',{profile:{name:'Updated',phone:'9999999999'},addresses:[]},cc);
 await req('admin/orders','PUT',{...order,status:'Delivered',payment:'Paid',tracking:'TRACK-123'},ac);
 const dash=(await req('dashboard','GET',null,cc)).data;assert.equal(dash.profile.name,'Updated');assert.equal(dash.orders[0].tracking,'TRACK-123');
 await req('reviews','POST',{productId:product.id,rating:5,headline:'Great',comment:'Good product'},other,403);
 await req('reviews','POST',{productId:product.id,rating:5,headline:'Great',comment:'Good product'},cc,201);
 const review=(await req('admin/state','GET',null,ac)).data.reviews[0];await req('admin/reviews','PUT',{...review,status:'Published'},ac);
 assert.equal((await req('products/'+product.id)).data.reviewDemo.distribution[5],1);
 const ticket=(await req('support','POST',{name:'Sample',email:'customer@example.test',topic:'Order assistance',message:'Please help',order:order.id},'',201)).data;
 await req('admin/tickets','PUT',{id:ticket.id,status:'Resolved'},ac);
 await req('newsletter','POST',{email:'customer@example.test'});
 const cat=(await req('admin/categories','PUT',{name:'Test category',status:'Active'},ac)).data.categories.find(x=>x.name==='Test category');await req('admin/categories','DELETE',{id:cat.id},ac);
 await req('admin/banners','PUT',{title:'Fresh styles',description:'New collection',image:'hero-one.png',status:'Active'},ac);
 assert.ok((await req('store')).data.banners.some(x=>x.title==='Fresh styles'));
 const reset=(await req('auth/forgot','POST',{email:'customer@example.test'})).data.testToken;
 await req('auth/reset','POST',{token:reset,password:'Changed123!'});
 await req('auth/reset','POST',{token:reset,password:'Changed123!'},'',400);
 await req('dashboard','GET',null,cc,401);
 await stop();await start();
 const {cookie:newCookie}=await req('auth/login','POST',{email:'customer@example.test',password:'Changed123!'});
 assert.equal((await req('dashboard','GET',null,newCookie)).data.orders.length,1);
 const persisted=(await req('admin/state','GET',null,ac)).data;assert.equal(persisted.tickets[0].status,'Resolved');assert.equal(persisted.products[0].stock,1);
 }finally{if(server?.listening)await stop();rmSync(dir,{recursive:true,force:true})}
});
