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
  const mk=(src)=>{const i=document.createElement('img');i.src=base+src;i.alt='';i.decoding='async';Object.assign(i.style,{position:'absolute',left:0,top:0,width:'100%',height:'100%',willChange:'transform,opacity'});el.appendChild(i);return i};
  const trunk=mk('trunk.png'), lu=mk('leafU.png'), ll=mk('leafL.png');
  const letters=LET.map(([a,b])=>{const i=mk('word.png');i.style.clipPath=`inset(0 ${(100-(b+8)/W*100).toFixed(2)}% 0 ${((a-8)/W*100).toFixed(2)}%)`;return i});
  const sub=mk('sub.png');
  // stem attach point (logo px)
  ll.style.transformOrigin=`${438/W*100}% ${392/H*100}%`;
  lu.style.transformOrigin=`${440/W*100}% ${352/H*100}%`;
  const imgs=[trunk,lu,ll,...letters,sub];
  const f=function(t){
    // 1) trunk grows from the ground
    const k=eio(P(t,0,0.85));
    trunk.style.clipPath=`inset(${(1-k)*100}% 0 0 0)`;trunk.style.opacity=P(t,0,0.1);
    trunk.style.transform=`translateY(${(1-eo(P(t,0,0.85)))*4}%)`;
    // 2) lower leaf sprouts, then upper leaf
    const a=P(t,0.75,1.55), b=P(t,1.0,1.85);
    ll.style.opacity=P(t,0.75,0.95);ll.style.transform=`rotate(${lerp(-38,0,eo(a))}deg) scale(${lerp(0.05,1,eb(a))})`;
    ll.style.filter=`saturate(${lerp(.4,1,a)}) brightness(${lerp(.75,1,a)})`;
    lu.style.opacity=P(t,1.0,1.2);lu.style.transform=`rotate(${lerp(34,0,eo(b))}deg) scale(${lerp(0.05,1,eb(b))})`;
    lu.style.filter=`saturate(${lerp(.4,1,b)}) brightness(${lerp(.75,1,b)})`;
    // 3) ISKA letters rise one by one
    letters.forEach((l,i)=>{const s=1.75+i*0.11;const q=eo(P(t,s,s+0.45));l.style.opacity=P(t,s,s+0.3);l.style.transform=`translateY(${(1-q)*6}%)`;l.style.filter=`blur(${(1-P(t,s,s+0.35))*6}px)`});
    // 4) PROPERTY INVEST opens from the center
    const c=eio(P(t,2.25,2.85));sub.style.clipPath=`inset(0 ${(1-c)*50}% 0 ${(1-c)*50}%)`;sub.style.opacity=P(t,2.25,2.4);
  };
  f.ready=Promise.all(imgs.map(i=>i.decode().catch(()=>{})));
  f(0);return f;
};
})();

(function () {
  "use strict";
  var root = document.documentElement;
  if (!root.classList.contains("intro-on")) return;
  var done = false, started = false, t0 = 0, raf = 0, outAt = 3.25;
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
        L(Math.min(t, 3.2));
        if (t >= outAt) { finish(); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    Promise.race([L.ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(go);
  }

  try { build(); } catch (e) { finish(); }
  setTimeout(finish, 7000); // güvenlik
})();
