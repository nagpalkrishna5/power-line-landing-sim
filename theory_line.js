// Predicts tracking error on a swinging line from control theory, then checks it against the simulator.
// Gain = |S(jw)| = |1/(1+C(jw)P(jw))|: error amplitude divided by swing amplitude. Above 1, chasing is worse than holding still.
const {Landing}=require('./sim.js');const G=require('./results.json').best;
const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div=(a,b)=>{const n=b[0]**2+b[1]**2;return[(a[0]*b[0]+a[1]*b[1])/n,(a[1]*b[0]-a[0]*b[1])/n]};
function gain(T,d,g){const w=2*Math.PI/T,C=mul([g.kp,g.kd*w-g.ki/w],[Math.cos(w*d),-Math.sin(w*d)]),P=mul([-w*w,.3*w],[1,.12*w]),L=div(C,P);return 1/Math.hypot(1+L[0],L[1])}
const rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length),out=[];
for(const d of[.1,.2,.3]){const g=G[d];let be=null;for(let T=12;T>.6;T-=.01)if(gain(T,d,g)>=1){be=+T.toFixed(2);break}
 const curve=[];for(let T=be-.35;T<=8.001;T+=.05)curve.push([+T.toFixed(2),+gain(T,d,g).toFixed(3)]);
 const sim=[2,2.5,3,4,5,6,8].filter(T=>T>=be-.35).map(T=>{const e=[];for(let i=0;i<2000;i++)e.push(Landing.land({wind:0,gust:0,sway:.1,period:T,delay:d,kp:g.kp,kd:g.kd,ki:g.ki,seed:9000+i}).cross);return[T,+(rms(e)/(.1/Math.SQRT2)).toFixed(3)]});
 out.push({delay_ms:d*1000,break_even_s:be,curve,sim})}
require('fs').writeFileSync('theory.json',JSON.stringify(out));for(const o of out)console.log(o.delay_ms,o.break_even_s,JSON.stringify(o.sim),o.sim.map(([T])=>gain(T,o.delay_ms/1000,G[o.delay_ms/1000]).toFixed(2)).join(' '));
