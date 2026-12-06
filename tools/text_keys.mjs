const [a,b]=process.argv.slice(2);
const A=(await import(a)).default, B=(await import(b)).default;
function walk(x,y,path){ if(typeof x!==typeof y){console.log("type",path);return;}
 if(Array.isArray(x)){ if(!Array.isArray(y)||x.length!==y.length) console.log("arrlen",path,x.length,y&&y.length); x.forEach((v,i)=>{ if(typeof v==="object"&&v) walk(v,y[i],path+"["+i+"]");}); return;}
 if(x&&typeof x==="object"){ for(const k in x){ if(!(k in y)) console.log("missing",path+"."+k); else walk(x[k],y[k],path+"."+k);} for(const k in y) if(!(k in x)) console.log("extra",path+"."+k);}
 if(typeof x==="string"){ const ph=s=>(s.match(/\{\w+\}/g)||[]).sort().join(); if(ph(x)!==ph(y)) console.log("placeholders",path,ph(x),"|",ph(y)); }
}
walk(A,B,"T");
