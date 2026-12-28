// Multirotor landing on a dock in gusty wind. Point mass, two horizontal axes, delayed position measurement.
(function(root){
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const D={wind:6,gust:0.3,delay:0.1,kp:2.2,kd:2.6,ki:0.5,rule:'steady',sensor:'camera',lostAt:0,seed:1,h0:6,drag:0.3,amax:6,sway:0,period:5,dt:0.02,trace:false};
function land(o){
  const p=Object.assign({},D,o),r=rng(p.seed*104729+7),g=()=>Math.sqrt(-2*Math.log(r()+1e-12))*Math.cos(6.283185*r());
  const dt=p.dt,n=Math.max(1,Math.round(p.delay/dt)),q=[];
  let x=0.5*g(),y=0.5*g(),vx=0,vy=0,h=p.h0,ix=0,iy=0,gx=0,gy=0,bx=0.8*g(),by=0.8*g(),t=0,ok=0,commit=false,mx=x,my=y,fx=0,fy=0;const tr=[];
  const th=2.0,sg=p.gust*p.wind; // gusts: first-order noise with a 2 s memory
  let hold=0;const ph=6.283185*r(),om=6.283185/p.period;let ty=0,tv=0;
  while(h>0&&t<60){
    gx+=-gx/th*dt+sg*Math.sqrt(2*dt/th)*g();gy+=-gy/th*dt+sg*Math.sqrt(2*dt/th)*g();
    bx+=-bx/40*dt+0.8*Math.sqrt(2*dt/40)*g();by+=-by/40*dt+0.8*Math.sqrt(2*dt/40)*g();
    // measurement: camera noise shrinks with height; corrected GNSS is about 2 cm; uncorrected GNSS wanders by about 0.8 m per axis
    ty=p.sway*Math.sin(om*t+ph);tv=p.sway*om*Math.cos(om*t+ph);
    const good=p.sensor==='camera'||h>p.lostAt,s=p.sensor==='camera'?0.005+0.01*h:0.02;
    q.push([x+s*g()+(good?0:bx),y-ty+s*g()+(good?0:by),vx+0.05*g(),vy-tv+0.05*g()]);const m=q.length>n?q.shift():q[0];
    mx=m[0];my=m[1];const e=Math.hypot(mx,my);
    ix=Math.max(-4,Math.min(4,ix+mx*dt));iy=Math.max(-4,Math.min(4,iy+my*dt));
    let ax=-p.kp*mx-p.kd*m[2]-p.ki*ix,ay=-p.kp*my-p.kd*m[3]-p.ki*iy;const a=Math.hypot(ax,ay);if(a>p.amax){ax*=p.amax/a;ay*=p.amax/a}
    fx+=(ax-fx)*dt/0.12;fy+=(ay-fy)*dt/0.12; // the airframe takes about 0.12 s to tilt
    vx+=(fx+p.drag*(p.wind+gx-vx))*dt;vy+=(fy+p.drag*(gy-vy))*dt;x+=vx*dt;y+=vy*dt;
    let vz=0.5;
    if(p.rule==='wait'){if(h<=0.8&&!commit){ok=e<0.05&&Math.hypot(m[2],m[3])<0.15?ok+dt:0;hold+=dt;if(ok>=0.3||hold>20)commit=true;vz=0}if(commit)vz=1.0}
    h-=vz*dt;t+=dt;if(p.trace)tr.push([t,x,y,Math.max(0,h),p.wind+gx,commit,ty]);
  }
  return{err:Math.hypot(x,y),cross:Math.abs(y-ty),crossSigned:y-ty,side:Math.abs(vy-tv),x,y,t,tr};
}
root.Landing={land,D};
})(typeof module!=='undefined'?module.exports:window);
