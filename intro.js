/* ISKA — giriş animasyonu: logo belirir (I gövdesi, ardından yapraklar), sonra şeffaflaşarak dağılır. Oturum başına bir kez. */
// ISKA logo reveal: I (trunk) grows up, leaves sprout to form K, then wordmark.
// Usage: const L = ISKALogo(containerEl, basePath); L(t)  // t = seconds since reveal start (0..3)
(function(){
const W=1019,H=826;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), P=(t,a,b)=>cl((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eb=x=>{const c1=1.4,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const lerp=(a,b,x)=>a+(b-a)*x;
const LET=[[179,203],[306,415],[523,647],[713,871]];
window.ISKALogo=function(el,base){
  el.style.position=el.style.position||'relative';el.style.aspectRatio=W+'/'+H;
  const mk=(src)=>{const i=document.createElement('img');i.src=base+src;Object.assign(i.style,{position:'absolute',left:0,top:0,width:'100%',height:'100%',willChange:'transform,opacity'});el.appendChild(i);return i};
  const trunk=mk('trunk.png');
  const CW=640, CH=519;
  const mkc=()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;Object.assign(c.style,{position:'absolute',left:0,top:0,width:'100%',height:'100%'});el.appendChild(c);return c};
  const ll=mkc(), lu=mkc();
  const load=(src)=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=base+src});
  const px=(img)=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;const x=c.getContext('2d');x.drawImage(img,0,0,CW,CH);return x.getImageData(0,0,CW,CH).data};
  let G=null;
  const prep=Promise.all([load('leafL.png'),load('leafU.png'),load('grow.png')]).then(([a,b,g])=>{
    const dg=px(g); const mkLeaf=(img,cv)=>{const d=px(img);const idx=[];for(let i=0;i<CW*CH;i++){if(d[i*4+3]>2)idx.push(i)}
      const n=idx.length,I=new Uint32Array(idx),R=new Uint8ClampedArray(n*4),Dd=new Float32Array(n);
      for(let k=0;k<n;k++){const i=I[k];R[k*4]=d[i*4];R[k*4+1]=d[i*4+1];R[k*4+2]=d[i*4+2];R[k*4+3]=d[i*4+3];Dd[k]=dg[i*4]/255}
      const ctx=cv.getContext('2d');return {ctx,I,R,Dd,out:ctx.createImageData(CW,CH),last:-1}};
    G={L:mkLeaf(a,ll),U:mkLeaf(b,lu)};
  }).catch(()=>{G=null});
  // grow a leaf along its stem: pixels appear in order of distance along the stem from the trunk
  const paint=(lf,r)=>{
    if(!lf||Math.abs(lf.last-r)<0.0015)return; lf.last=r;
    const o=lf.out.data,{I,R,Dd}=lf,soft=0.035;
    for(let k=0;k<I.length;k++){const i=I[k]*4,e=(r-Dd[k])/soft;let a=e<=0?0:e>=1?1:e;
      const y=1-Math.min(1,(r-Dd[k])/0.16); const yy=y>0?y*0.55:0; // fresh growth is lighter
      o[i]=R[k*4]+(205-R[k*4])*yy;o[i+1]=R[k*4+1]+(226-R[k*4+1])*yy;o[i+2]=R[k*4+2]+(140-R[k*4+2])*yy;o[i+3]=R[k*4+3]*a}
    lf.ctx.putImageData(lf.out,0,0);
  };
  const letters=LET.map(([a,b])=>{const i=mk('word.png');i.style.clipPath=`inset(0 ${(100-(b+8)/W*100).toFixed(2)}% 0 ${((a-8)/W*100).toFixed(2)}%)`;return i});
  const sub=mk('sub.png');
  // stem attach point (logo px)
  const J=[426,388], F=[452,318];
  ll.style.transformOrigin=`${J[0]/W*100}% ${J[1]/H*100}%`;
  lu.style.transformOrigin=`${F[0]/W*100}% ${F[1]/H*100}%`;
  const imgs=[trunk,...letters,sub];
  const f=function(t){
    // 1) trunk grows from the ground
    const k=eio(P(t,0,0.85));
    trunk.style.clipPath=`inset(${(1-k)*100}% 0 0 0)`;trunk.style.opacity=P(t,0,0.1);
    trunk.style.transform=`translateY(${(1-eo(P(t,0,0.85)))*4}%)`;
    // 2) leaves grow out of the trunk: unfold along their own axis from the stem
    const r=1.06*(0.15*P(t,0.7,2.2)+0.85*eio(P(t,0.7,2.2)));
    if(G){paint(G.L,r);paint(G.U,r);}
    const pu=P(r,0.15,0.9);                                   // upper leaf opens as it grows
    lu.style.transform=`rotate(-55deg) scale(${lerp(0.55,1,eo(pu))},${lerp(0.35,1,eo(pu))}) rotate(55deg) rotate(${(1-eo(pu))*8}deg)`;
    const pl=P(r,0.1,1);
    ll.style.transform=`rotate(${(1-eo(pl))*-7}deg)`;
    // 3) ISKA letters rise one by one
    letters.forEach((l,i)=>{const s=2.0+i*0.11;const q=eo(P(t,s,s+0.45));l.style.opacity=P(t,s,s+0.3);l.style.transform=`translateY(${(1-q)*6}%)`;l.style.filter=`blur(${(1-P(t,s,s+0.35))*6}px)`});
    // 4) PROPERTY INVEST opens from the center
    const c=eio(P(t,2.5,3.1));sub.style.clipPath=`inset(0 ${(1-c)*50}% 0 ${(1-c)*50}%)`;sub.style.opacity=P(t,2.5,2.65);
  };
  f.ready=Promise.all([prep,...imgs.map(i=>i.decode().catch(()=>{}))]);
  f(0);return f;
};
})();

(function () {
  "use strict";
  var root = document.documentElement;
  if (!root.classList.contains("intro-on")) return;
  var done = false, started = false, t0 = 0, raf = 0, outAt = 3.6;
  var src = (document.currentScript && document.currentScript.src) || "";
  var base = src.replace(/intro\.js.*$/, "") + "assets/intro/";

  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem("iskaIntro", "1"); } catch (e) {}
    var ov = document.getElementById("intro");
    root.classList.remove("intro-on");
    root.classList.add("intro-leaving");
    if (ov) ov.classList.add("is-out");
    setTimeout(function () {
      cancelAnimationFrame(raf);
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      root.classList.remove("intro-leaving");
    }, 1100);
  }

  function build() {
    var ov = document.createElement("div");
    ov.id = "intro"; ov.className = "intro"; ov.setAttribute("aria-hidden", "true");
    ov.innerHTML = '<div class="intro__bg"></div><div class="intro__logo"></div>';
    document.body.appendChild(ov);
    var L = window.ISKALogo(ov.querySelector(".intro__logo"), base);
    ov.addEventListener("click", finish);
    window.addEventListener("keydown", finish, { once: true });
    var go = function () {
      if (started || done) return; started = true;
      t0 = performance.now();
      var tick = function (now) {
        var t = (now - t0) / 1000;
        L(Math.min(t, 3.3));
        if (t >= outAt) { finish(); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    Promise.race([L.ready, new Promise(function (r) { setTimeout(r, 1500); })]).then(go);
  }

  try { build(); } catch (e) { finish(); }
  setTimeout(finish, 7000); // güvenlik
})();
