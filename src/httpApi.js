export async function api(path,method='GET',data){
 const r=await fetch('/api/'+path,{method,credentials:'same-origin',headers:method==='GET'?{}:{'Content-Type':'application/json'},body:method==='GET'?undefined:JSON.stringify(data||{})});
 const result=await r.json().catch(()=>({}));if(!r.ok)throw Error(result.error||'Service unavailable');return result;
}
