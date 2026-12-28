const {Landing}=require('./sim.js');const fs=require('fs');const out={docks:[],gnss:[]};
const pct=(a,p)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(p*a.length))];
const stats=(o,N,base)=>{const e=[],t=[];for(let i=0;i<N;i++){const r=Landing.land({...o,seed:base+i});e.push(r.err);t.push(r.t)}return{in10:e.filter(v=>v<=.1).length/N*100,p95:pct(e,.95)*100,med:pct(e,.5)*100,t:pct(t,.5)}};
// tune gains separately for every delay (seeds 1-150 at 8 m/s), then score on unseen seeds
const best={};
for(const d of[.05,.1,.2,.3]){let b=null;for(const kp of[1.8,2.5,3.5,5,7,10,14])for(const kd of[2.5,3.5,4.5,6,8])for(const ki of[.8,2,4]){const s=stats({delay:d,kp,kd,ki,wind:8},150,1);if(!b||s.p95<b.s)b={kp,kd,ki,s:s.p95}}best[d]=b;console.log('gains',d,JSON.stringify(b))}
for(const rule of['steady','wait'])for(const d of[.05,.1,.2,.3])for(const w of[2,4,6,8,10,12]){const s=stats({rule,delay:d,wind:w,kp:best[d].kp,kd:best[d].kd,ki:best[d].ki},1000,5000);out.docks.push({rule,d,w,...s})}
out.line=[];
for(const T of[3,5,8])for(const d of[.05,.1,.2,.3])for(const sway of[0,.3]){const b=best[d],c=[],v=[];for(let i=0;i<1000;i++){const r=Landing.land({sway,period:T,delay:d,wind:6,kp:b.kp,kd:b.kd,ki:b.ki,seed:20000+i});c.push(r.cross);v.push(r.side)}out.line.push({T,d,sway,in10:c.filter(q=>q<=.1).length/10,p95:pct(c,.95)*100,side:pct(v,.5)})}
out.best=best;fs.writeFileSync('results.json',JSON.stringify(out));
for(const r of out.docks)console.log(r.rule,r.d,r.w,'in10',r.in10.toFixed(1),'p95',r.p95.toFixed(1),'t',r.t.toFixed(1));for(const r of out.line)console.log(JSON.stringify(r));
