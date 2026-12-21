import assert from 'node:assert/strict';
import {createServer as createVite,preview} from 'vite';
import {createServer as createNode} from '../server/index.js';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const backend=createNode({dbPath:':memory:'});
let dev,prod;
try{
 await new Promise((res,rej)=>{backend.once('error',rej);backend.listen(3001,'127.0.0.1',res)});
 dev=await createVite({server:{port:5187,host:'127.0.0.1',strictPort:true,watch:null},logLevel:'error'});await dev.listen();
 const base='http://127.0.0.1:5187';
 const main=await fetch(base+'/src/main.jsx');assert.equal(main.status,200);assert.ok((await main.text()).includes('/src/site-chrome.css'));
 const css=await fetch(base+'/src/site-chrome.css?direct');assert.equal(css.status,200);const text=await css.text();assert.ok(text.includes('.seo-main-head{display:flex'));assert.ok(text.includes('.seo-footer-grid{display:grid'));
 for(const route of ['/men/jeans/baggy/','/blog/','/about-us/','/support/']){const r=await fetch(base+route);assert.equal(r.status,200);const html=await r.text();assert.ok(html.includes('href="/site-chrome.css"'),route);assert.ok(html.includes('class="seo-header"'),route);assert.ok(html.includes('class="seo-footer"'),route)}
 const {SiteHeader,SiteFooter}=await dev.ssrLoadModule('/src/SiteChrome.jsx');const chrome=(await (await fetch(base+'/api/store')).json()).chrome;
 chrome.socials=[{label:'Instagram',url:'https://example.com/instagram'}];
 const header=renderToStaticMarkup(React.createElement(SiteHeader,{chrome,count:2,wish:1})),footer=renderToStaticMarkup(React.createElement(SiteFooter,{chrome}));
 assert.ok(header.includes('seo-header')&&header.includes('zumpon-logo.webp'));assert.ok(footer.includes('seo-footer')&&footer.includes('example.com/instagram'));assert.ok(renderToStaticMarkup(React.createElement(SiteHeader)).includes('seo-header'));assert.ok(renderToStaticMarkup(React.createElement(SiteFooter)).includes('seo-footer'));
 await dev.close();dev=null;
 prod=await preview({preview:{port:5188,host:'127.0.0.1',strictPort:true},logLevel:'error'});
 const origin='http://127.0.0.1:5188';const html=await (await fetch(origin+'/')).text();const style=html.match(/href="(\/assets\/[^"]+\.css)"/)?.[1];assert.ok(style);const built=await fetch(origin+style);assert.equal(built.status,200);const stylesheet=await built.text();assert.ok(stylesheet.includes('.seo-main-head{display:flex'));assert.ok(stylesheet.includes('.seo-footer-grid{display:grid'));
 console.log('PASS: Vite dev CSS, CMS route proxy, React header/footer markup and built Vite preview CSS');
}finally{if(dev)await dev.close();if(prod)await new Promise(r=>prod.httpServer.close(r));if(backend.listening)await new Promise(r=>backend.close(r))}
