gsap.registerPlugin(ScrollTrigger);

/* ---------- Lenis smooth scroll ---------- */
let lenis;
try{
  lenis = new Lenis({ lerp:0.1, smoothWheel:true });
  function raf(time){ lenis.raf(time); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time)=>{ lenis.raf(time*1000); });
  gsap.ticker.lagSmoothing(0);
}catch(e){ console.log('Lenis unavailable, using native scroll'); }

/* ---------- custom cursor ---------- */
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mx=innerWidth/2,my=innerHeight/2, rx=mx, ry=my;
window.addEventListener('mousemove', e=>{
  mx=e.clientX; my=e.clientY;
  dot.style.left=mx+'px'; dot.style.top=my+'px';
});
function animateRing(){
  rx += (mx-rx)*0.18; ry += (my-ry)*0.18;
  ring.style.left=rx+'px'; ring.style.top=ry+'px';
  requestAnimationFrame(animateRing);
}
animateRing();
document.querySelectorAll('a, button, .pcard, .magnetic, .skill-tag').forEach(el=>{
  el.addEventListener('mouseenter', ()=> ring.classList.add('big'));
  el.addEventListener('mouseleave', ()=> ring.classList.remove('big','view'));
});
document.querySelectorAll('.pcard').forEach(el=> el.addEventListener('mouseenter', ()=> ring.classList.add('view')));

/* ---------- magnetic buttons ---------- */
document.querySelectorAll('.magnetic').forEach(m=>{
  m.addEventListener('mousemove', e=>{
    const r = m.getBoundingClientRect();
    const relX = e.clientX - r.left - r.width/2;
    const relY = e.clientY - r.top - r.height/2;
    gsap.to(m.querySelector('a,button'), {x:relX*0.35, y:relY*0.4, duration:0.4, ease:'power2.out'});
  });
  m.addEventListener('mouseleave', ()=>{
    gsap.to(m.querySelector('a,button'), {x:0,y:0,duration:0.5, ease:'elastic.out(1,0.4)'});
  });
});

/* ================= SIGNATURE EFFECT 1: TEXT SCRAMBLE HERO ================= */
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*<>/\\';
function scrambleInto(el, finalText, duration=900){
  const startTime = performance.now();
  function frame(now){
    const progress = Math.min((now-startTime)/duration, 1);
    let out = '';
    for(let i=0;i<finalText.length;i++){
      const ch = finalText[i];
      if(ch===' '){ out+=' '; continue; }
      const revealAt = (i/finalText.length);
      if(progress > revealAt + 0.15){ out += ch; }
      else{ out += CHARS[Math.floor(Math.random()*CHARS.length)]; }
    }
    el.textContent = out;
    if(progress < 1) requestAnimationFrame(frame);
    else el.textContent = finalText;
  }
  requestAnimationFrame(frame);
}
window.addEventListener('load', ()=>{
  document.querySelectorAll('.scramble').forEach((el,i)=>{
    setTimeout(()=> scrambleInto(el, el.dataset.text, 1000), 200 + i*260);
  });
});
gsap.from('.hero-title', {opacity:0, y:24, duration:1, ease:'power3.out', delay:0.1});
gsap.from('.hero-desc, .hero-cta-row, .keyword-rotator', {opacity:0, y:20, duration:0.9, delay:0.9, stagger:0.15});
gsap.from('.hero-art-wrap', {opacity:0, y:30, scale:0.96, duration:1.1, delay:0.4, ease:'power3.out'});
gsap.from('.orbit-tag', {opacity:0, scale:0.7, duration:0.7, delay:1.2, stagger:0.15});

/* ---------- keyword rotator ---------- */
const kwTrack = document.getElementById('kwTrack');
let kwIndex = 0;
const kwCount = kwTrack.children.length;
setInterval(()=>{
  kwIndex = (kwIndex+1) % kwCount;
  kwTrack.style.transform = `translateY(-${kwIndex*22}px)`;
}, 1800);

/* ================= SIGNATURE EFFECT 2: SCROLL PROGRESS RING ================= */
const prFill = document.getElementById('prFill');
const prLabel = document.getElementById('prLabel');
const CIRC = 2*Math.PI*24;
prFill.style.strokeDasharray = CIRC;
window.addEventListener('scroll', ()=>{
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  prFill.style.strokeDashoffset = CIRC * (1 - Math.max(0,Math.min(1,scrolled)));
  prLabel.textContent = Math.round(scrolled*100) > 2 ? Math.round(scrolled*100) : 'TOP';
});
document.getElementById('progressRing').addEventListener('click', ()=>{
  window.scrollTo({top:0, behavior:'smooth'});
});

/* ---------- scroll reveals ---------- */
document.querySelectorAll('.reveal').forEach(el=>{
  gsap.to(el, { opacity:1, y:0, duration:1, ease:'power3.out',
    scrollTrigger:{ trigger: el, start:'top 85%' } });
});
[['.services-grid','.service-card'],['.bento','.pcard'],['.timeline','.tl-item'],['.process-list','.process-row'],['.skill-cloud','.skill-tag']].forEach(([parent, child])=>{
  const items = document.querySelectorAll(`${parent} ${child}`);
  gsap.from(items, { opacity:0, y:30, duration:0.8, stagger:0.07, ease:'power3.out',
    scrollTrigger:{ trigger: parent, start:'top 80%' } });
});

/* impact + fact count-up */
function countUp(el, target, suffix=''){
  let obj = {val:0};
  ScrollTrigger.create({
    trigger: el, start:'top 90%',
    onEnter: ()=> gsap.to(obj, {val:target, duration:1.6, ease:'power2.out',
      onUpdate:()=>{ el.textContent = Math.floor(obj.val) + suffix; } })
  });
}
document.querySelectorAll('.impact-item .num').forEach(el=>{
  const raw = el.textContent.trim();
  const m = raw.match(/\d+/); if(!m) return;
  countUp(el, parseInt(m[0]), raw.replace(/\d+/,''));
});
document.querySelectorAll('.fact .num').forEach(el=>{
  countUp(el, parseInt(el.dataset.count), '');
});

/* ================= SIGNATURE EFFECT 3: 3D TILT PROJECT CARDS ================= */
document.querySelectorAll('.pcard.tilt').forEach(card=>{
  const maxTilt = 10;
  card.addEventListener('mousemove', e=>{
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left)/r.width;
    const py = (e.clientY - r.top)/r.height;
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;
    gsap.to(card, {rotateX:rotX, rotateY:rotY, duration:0.4, ease:'power2.out', transformPerspective:800});
    const shine = card.querySelector('.shine');
    if(shine) shine.style.background = `radial-gradient(circle at ${px*100}% ${py*100}%, rgba(255,255,255,0.28), transparent 55%)`;
  });
  card.addEventListener('mouseleave', ()=>{
    gsap.to(card, {rotateX:0, rotateY:0, duration:0.6, ease:'power3.out'});
  });
});

/* ================= SIGNATURE EFFECT 4: PINNED HORIZONTAL TOOLS RAIL =================
   Desktop (>=900px): .pin-stage is pinned via plain CSS `position:sticky`, and the
   wrapper's height is calculated in JS to *exactly* match the horizontal distance the
   track needs to travel — no guessed vh value, so there's no leftover dead scroll space.
   Mobile (<900px): the pin/scrub is skipped entirely; CSS switches the track to a native
   swipeable, scroll-snap row (see style.css), which is the right pattern for touch. */
(function(){
  const track = document.getElementById('pinTrack');
  const wrap = document.getElementById('pinWrap');
  if(!track || !wrap) return;

  let st = null;

  function teardown(){
    if(st){ st.kill(); st = null; }
    gsap.set(track, {x:0, clearProps:'transform'});
    wrap.style.height = '';
  }

  function setup(){
    if(window.innerWidth < 900){
      teardown();
      return;
    }
    if(st) st.kill();
    const scrollDistance = Math.max(0, track.scrollWidth - window.innerWidth + 100);
    wrap.style.height = (window.innerHeight + scrollDistance) + 'px';
    gsap.set(track, {x:0});
    st = ScrollTrigger.create({
      trigger: wrap,
      start:'top top',
      end:()=> '+='+scrollDistance,
      scrub:0.6,
      invalidateOnRefresh:true,
      onUpdate: self => gsap.set(track, {x: -scrollDistance * self.progress})
    });
  }

  window.addEventListener('load', ()=>{ setup(); ScrollTrigger.refresh(); });

  let resizeTimer;
  window.addEventListener('resize', ()=>{
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(()=>{ setup(); ScrollTrigger.refresh(); }, 200);
  });
})();

/* ---------- project modal ---------- */
const projectData = {
  m1:{img:"images/branding-lifecare.jpg", cat:"Branding & Identity", title:"Lifecare Homoeopathic", desc:"A complete identity system built for a homeopathic clinic and pharmacy — a botanical monogram, signage, business cards, ID badges, stationery and packaging touchpoints, all carrying the same natural-healing story."},
  m2:{img:"images/mobile-app-pet.jpg", cat:"Mobile App / UI-UX", title:"Pet Care App", desc:"A five-screen UI flow for a pet-services app — home, top services, category browsing, reviews and cart — designed around fast task completion and a friendly, approachable visual tone."},
  m3:{img:"images/webpage-ui.jpg", cat:"Web Design / UI", title:"Product Landing Pages", desc:"Four distinct web experiences designed back to back — a live-streaming dashboard, a VR product site, a smartwatch storefront and an onboarding screen — each carrying its own visual language while staying interface-consistent."},
  m4:{img:"images/brochure-supermarket.jpg", cat:"Brochure & Print", title:"Supermarket Trifold", desc:"A trifold brochure for a grocery brand, balancing dense pricing and offer information against a clean grid and appetite-driving product photography."},
  m5:{img:"images/social-mockup.jpg", cat:"Social Media", title:"Akshay Pure Veg — Social Kit", desc:"Menu-led Instagram creatives for a restaurant brand — cold coffee, family thalis and stay promotions — tuned for scroll-stopping contrast and clear pricing."},
  m6:{img:"images/social-grid.jpg", cat:"Social Media", title:"Campaign & Awareness Posts", desc:"A mixed content calendar spanning skincare launches, real-estate promos, awareness-day creatives and festival posts — produced for several clients across categories."}
};
const modalBg = document.getElementById('modalBg');
const modalCard = document.getElementById('modalCard');
document.querySelectorAll('.pcard').forEach(card=>{
  card.addEventListener('click', ()=>{
    const data = projectData[card.dataset.modal];
    if(!data) return;
    modalCard.innerHTML = `
      <img src="${data.img}" alt="${data.title}">
      <div class="modal-body">
        <div class="eyebrow">${data.cat}</div>
        <h3 style="font-size:28px;margin-top:16px;">${data.title}</h3>
        <p style="color:var(--muted);margin-top:14px;font-size:15px;">${data.desc}</p>
      </div>`;
    modalBg.classList.add('open');
  });
});
document.getElementById('modalClose').addEventListener('click', ()=> modalBg.classList.remove('open'));
modalBg.addEventListener('click', e=>{ if(e.target===modalBg) modalBg.classList.remove('open'); });

document.getElementById('year').textContent = new Date().getFullYear();
