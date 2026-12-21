import React,{useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,ArrowUpRight} from 'lucide-react';

export const collections=[
 {name:'Shirts & Tops',tile:0,ids:['pink-shirt','lavender-knit'],tone:'rose'},
 {name:'Wide Leg Jeans',tile:1,ids:['wide-leg'],tone:'lilac'},
 {name:'Shoulder Bags',tile:2,ids:['rose-bag'],tone:'peach'},
 {name:'Dresses',tile:3,ids:['floral-dress'],tone:'rose'},
 {name:'Straight Jeans',tile:4,ids:['indigo-jeans'],tone:'lilac'},
 {name:'Tote Bags',tile:5,ids:['canvas-tote'],tone:'peach'},
 {name:'Knitwear',tile:6,ids:['lavender-knit'],tone:'lilac'},
 {name:'Crossbody Bags',tile:7,ids:['caramel-bag'],tone:'rose'}
];
export default function CategorySlider({onShop,Photo}){
 const track=useRef(null);
 const[arrows,setArrows]=useState({prev:false,next:true});
 const update=()=>{const t=track.current;if(t)setArrows({prev:t.scrollLeft>2,next:t.scrollLeft+t.clientWidth<t.scrollWidth-2})};
 useEffect(()=>{update();const resize=new ResizeObserver(update);if(track.current)resize.observe(track.current);return()=>resize.disconnect()},[]);
 function advance(direction){const t=track.current;if(!t)return;const card=t.querySelector('.collection-card');const gap=parseFloat(getComputedStyle(t).columnGap)||0;const step=(card?.getBoundingClientRect().width||100)+gap;const visible=Math.max(1,Math.floor(t.clientWidth/step));t.scrollBy({left:direction*step*Math.max(1,visible-1),behavior:'smooth'})}
 return <section className="shell categories slider-section" id="collections"><div className="section-title"><div><small>FIND YOUR HAPPY</small><h2>Shop by category</h2></div><div className="collection-actions"><button className="text-button" onClick={()=>onShop('All')}>View all <ArrowUpRight size={16}/></button><div className="collection-arrows"><button onClick={()=>advance(-1)} disabled={!arrows.prev} aria-controls="category-slider" aria-label="Previous categories"><ChevronLeft size={20}/></button><button onClick={()=>advance(1)} disabled={!arrows.next} aria-controls="category-slider" aria-label="Next categories"><ChevronRight size={20}/></button></div></div></div><div id="category-slider" className="collection-track" ref={track} onScroll={update} aria-label="Fashion collections" tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}}}>{collections.map(c=><button key={c.name} className={'collection-card '+c.tone} onClick={()=>onShop(c.name)}><div className="collection-image"><Photo tile={c.tile}/></div><div className="collection-title">{c.name}<ArrowUpRight size={14}/></div></button>)}</div></section>
}
