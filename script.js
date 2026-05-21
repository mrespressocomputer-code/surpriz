/* ================================================================
   OZUR SİTESİ — Final Script
   ================================================================ */
'use strict';

const canvas = document.getElementById('particleCanvas');
const ctx    = canvas.getContext('2d');
let W = canvas.width  = window.innerWidth;
let H = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    if (appState === 'heart') { computeHeartGeometry(); positionHeartText(); }
    if (appState === 'login')  computeCardGeometry();
});

let appState = 'login';

/* ================================================================
   1. FLOAT PARÇACIKları
   ================================================================ */
const FLOAT_COLORS = ['#ff6b8a','#c084fc','#818cf8','#fb923c','#f472b6','#a78bfa','#38bdf8','#e879f9','#f43f5e'];
class FloatParticle {
    constructor(init) {
        this.x=Math.random()*W; this.y=init?Math.random()*H:-15;
        this.len=Math.random()*9+3; this.wid=Math.random()*2+1;
        this.rot=Math.random()*Math.PI; this.rs=(Math.random()-0.5)*0.013;
        this.vx=(Math.random()-0.5)*0.55; this.vy=Math.random()*0.75+0.22;
        this.col=FLOAT_COLORS[Math.floor(Math.random()*FLOAT_COLORS.length)];
        this.a=Math.random()*0.45+0.18;
    }
    update() {
        this.x+=this.vx; this.y+=this.vy; this.rot+=this.rs;
        if(this.y>H+15){this.y=-15;this.x=Math.random()*W;}
        if(this.x<-15) this.x=W+15; if(this.x>W+15) this.x=-15;
    }
    draw() {
        ctx.save(); ctx.globalAlpha=this.a;
        ctx.translate(this.x,this.y); ctx.rotate(this.rot);
        ctx.fillStyle=this.col;
        ctx.fillRect(-this.len/2,-this.wid/2,this.len,this.wid);
        ctx.restore();
    }
}
const floaters = Array.from({length:130},(_,i)=>new FloatParticle(true));

/* ================================================================
   2. GİRİŞ KARTI ÇİZİM ANİMASYONU
   ================================================================ */
let cardGeo={}, cardDrawOn=false, cardDrawT0=0, cardDrawDone=false;
const CARD_DRAW_MS=1400;

function computeCardGeometry() {
    const cw=Math.min(W*0.88,400), ch=320;
    const sx=W/2-cw/2, sy=H/2-ch/2, r=24;
    const pts=[], step=4;
    for(let x=sx+r;x<=sx+cw-r;x+=step) pts.push({x,y:sy});
    for(let a=-Math.PI/2;a<=0;a+=0.08) pts.push({x:sx+cw-r+Math.cos(a)*r,y:sy+r+Math.sin(a)*r});
    for(let y=sy+r;y<=sy+ch-r;y+=step) pts.push({x:sx+cw,y});
    for(let a=0;a<=Math.PI/2;a+=0.08) pts.push({x:sx+cw-r+Math.cos(a)*r,y:sy+ch-r+Math.sin(a)*r});
    for(let x=sx+cw-r;x>=sx+r;x-=step) pts.push({x,y:sy+ch});
    for(let a=Math.PI/2;a<=Math.PI;a+=0.08) pts.push({x:sx+r+Math.cos(a)*r,y:sy+ch-r+Math.sin(a)*r});
    for(let y=sy+ch-r;y>=sy+r;y-=step) pts.push({x:sx,y});
    for(let a=Math.PI;a<=Math.PI*1.5;a+=0.08) pts.push({x:sx+r+Math.cos(a)*r,y:sy+r+Math.sin(a)*r});
    pts.push({x:sx+r,y:sy});
    cardGeo={pts};
}

function drawCardOutline(progress) {
    const {pts}=cardGeo; if(!pts||pts.length<2) return;
    const n=Math.max(2,Math.floor(progress*pts.length));
    ctx.save();
    ctx.strokeStyle='#ff9ab5'; ctx.lineWidth=2.2;
    ctx.shadowColor='#ff6b8a'; ctx.shadowBlur=18;
    ctx.lineJoin='round'; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<n;i++) ctx.lineTo(pts[i].x,pts[i].y);
    ctx.stroke();
    if(n>10) {
        const prev=pts[Math.max(0,n-10)], cp=pts[n-1];
        const grad=ctx.createLinearGradient(prev.x,prev.y,cp.x,cp.y);
        grad.addColorStop(0,'rgba(255,107,138,0)');
        grad.addColorStop(1,'rgba(255,107,138,0.7)');
        ctx.strokeStyle=grad; ctx.lineWidth=4; ctx.shadowBlur=30;
        ctx.beginPath(); ctx.moveTo(prev.x,prev.y);
        for(let i=Math.max(0,n-10);i<n;i++) ctx.lineTo(pts[i].x,pts[i].y);
        ctx.stroke();
    }
    const cp=pts[n-1];
    ctx.beginPath(); ctx.arc(cp.x,cp.y,5,0,Math.PI*2);
    ctx.fillStyle='#ff6b8a'; ctx.shadowBlur=26; ctx.fill();
    ctx.restore();
}

function renderLoginScene(ts) {
    floaters.forEach(f=>{f.update();f.draw();});
    if(!cardDrawOn) return;
    const progress=Math.min((ts-cardDrawT0)/CARD_DRAW_MS,1);
    drawCardOutline(progress);
    if(progress>=1&&!cardDrawDone) {
        cardDrawDone=true;
        const card=document.getElementById('entry-card');
        card.classList.remove('hidden');
        requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.add('visible')));
    }
}

/* ================================================================
   3. KALP ECG SAHNESİ
   ================================================================ */
let heartCX,heartCY,heartScale,heartPath=[],ecgBaseY=0,ecgEndX=0;
let heartAnimOn=false,heartAnimT0=0,heartDone=false,heartGlow=0;
const ECG_MS=1700, HEART_MS=3000;

function computeHeartGeometry() {
    heartScale=Math.min(W*0.42,H*0.38)/16;
    heartCX=W/2; heartCY=H/2+Math.min(40,H*0.05);
    ecgBaseY=heartCY-5*heartScale; ecgEndX=heartCX;
    const STEPS=700; heartPath=[];
    for(let i=0;i<=STEPS;i++){
        const t=(i/STEPS)*Math.PI*2;
        const hx=16*Math.pow(Math.sin(t),3);
        const hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
        heartPath.push({x:heartCX+hx*heartScale,y:heartCY+hy*heartScale});
    }
}

function ecgWave(phase) {
    if(phase<0.05) return 0;
    if(phase<0.15) return -Math.sin((phase-0.05)/0.10*Math.PI)*11;
    if(phase<0.25) return 0;
    if(phase<0.27) return ((phase-0.25)/0.02)*5;
    if(phase<0.305) return 5-((phase-0.27)/0.035)*65;
    if(phase<0.345) return -60+((phase-0.305)/0.040)*74;
    if(phase<0.37) return 14-((phase-0.345)/0.025)*14;
    if(phase<0.48) return 0;
    if(phase<0.64) return -Math.sin((phase-0.48)/0.16*Math.PI)*16;
    return 0;
}

function drawECGLine(progress) {
    const endX=progress*ecgEndX; if(endX<2) return;
    ctx.save();
    ctx.strokeStyle='#ff1744'; ctx.lineWidth=2.8;
    ctx.shadowColor='#ff4081'; ctx.shadowBlur=16;
    ctx.lineJoin='round'; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(0,ecgBaseY);
    for(let x=0;x<=endX;x+=2) ctx.lineTo(x,ecgBaseY+ecgWave(((x/ecgEndX)*3)%1));
    ctx.stroke();
    ctx.beginPath(); ctx.arc(endX,ecgBaseY+ecgWave(((progress*3)%1)),5,0,Math.PI*2);
    ctx.fillStyle='#ff1744'; ctx.shadowBlur=28; ctx.fill();
    ctx.restore();
}

function drawHeartTrace(progress,ecgFade) {
    const n=Math.max(2,Math.floor(progress*heartPath.length));
    ctx.save();
    if(ecgFade>0.005) {
        ctx.globalAlpha=ecgFade; ctx.strokeStyle='#ff1744'; ctx.lineWidth=2.8;
        ctx.shadowColor='#ff4081'; ctx.shadowBlur=16; ctx.lineJoin='round';
        ctx.beginPath(); ctx.moveTo(0,ecgBaseY);
        for(let x=0;x<=ecgEndX;x+=2) ctx.lineTo(x,ecgBaseY+ecgWave(((x/ecgEndX)*3)%1));
        ctx.stroke(); ctx.globalAlpha=1;
    }
    ctx.strokeStyle='#ff1744'; ctx.lineWidth=2.8;
    ctx.shadowColor='#ff4081'; ctx.shadowBlur=18;
    ctx.lineJoin='round'; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(heartPath[0].x,heartPath[0].y);
    for(let i=1;i<n;i++) ctx.lineTo(heartPath[i].x,heartPath[i].y);
    ctx.stroke();
    if(n<heartPath.length) {
        const cp=heartPath[n-1];
        ctx.beginPath(); ctx.arc(cp.x,cp.y,5.5,0,Math.PI*2);
        ctx.fillStyle='#ff1744'; ctx.shadowBlur=30; ctx.fill();
    }
    if(progress>=1) {
        heartGlow+=0.035;
        const pulse=0.55+0.45*Math.sin(heartGlow);
        ctx.globalAlpha=0.22*pulse; ctx.strokeStyle='#ff4081'; ctx.lineWidth=16;
        ctx.shadowBlur=45; ctx.lineJoin='round';
        ctx.beginPath(); ctx.moveTo(heartPath[0].x,heartPath[0].y);
        heartPath.forEach(p=>ctx.lineTo(p.x,p.y)); ctx.stroke();
        ctx.globalAlpha=0.10*pulse; ctx.lineWidth=36; ctx.shadowBlur=70; ctx.stroke();
    }
    ctx.restore();
}

function renderHeartScene(ts) {
    if(!heartAnimOn) return;
    const elapsed=ts-heartAnimT0;
    floaters.forEach(f=>{f.update();f.draw();});
    if(elapsed<ECG_MS) {
        drawECGLine(elapsed/ECG_MS);
    } else {
        const hElapsed=elapsed-ECG_MS;
        const hProg=Math.min(hElapsed/HEART_MS,1);
        drawHeartTrace(hProg,Math.max(0,1-hElapsed/700));
        if(hProg>=0.65&&!heartDone) {
            heartDone=true;
            const txt=document.getElementById('heart-text');
            txt.classList.remove('hidden');
            requestAnimationFrame(()=>requestAnimationFrame(()=>txt.classList.add('visible')));
            setTimeout(()=>document.getElementById('scroll-hint').classList.remove('hidden'),1500);
        }
    }
}

function positionHeartText() {
    const txt=document.getElementById('heart-text');
    const heartTop=heartCY-13.5*heartScale;
    txt.style.top=`${Math.max(10,heartTop-60)}px`;
}

/* ================================================================
   4. BÖLÜM ECG (Resimlerin üstünde kırmızı ECG çizgisi)
   ================================================================ */
function runSectionECG(canvasEl) {
    const c   = canvasEl;
    const cx  = c.getContext('2d');
    c.width   = c.offsetWidth;
    c.height  = c.offsetHeight;
    const cW  = c.width;
    const cH  = c.height;
    const midY = cH / 2;

    // Animasyon: 2 ECG turu, her tur 2.5s, sonra dur
    let startT = null;
    const TOUR_MS   = 2500; // bir tur süresi
    const TOTAL_MS  = TOUR_MS * 2.5; // toplam animasyon süresi

    c.classList.add('active');

    function sectionEcgWave(phase) {
        if(phase<0.05) return 0;
        if(phase<0.15) return -Math.sin((phase-0.05)/0.10*Math.PI)*14;
        if(phase<0.25) return 0;
        if(phase<0.27) return ((phase-0.25)/0.02)*6;
        if(phase<0.305) return 6-((phase-0.27)/0.035)*70;
        if(phase<0.345) return -64+((phase-0.305)/0.040)*80;
        if(phase<0.37) return 16-((phase-0.345)/0.025)*16;
        if(phase<0.48) return 0;
        if(phase<0.64) return -Math.sin((phase-0.48)/0.16*Math.PI)*18;
        return 0;
    }

    function frame(ts) {
        if(!startT) startT=ts;
        const elapsed=ts-startT;
        if(elapsed>TOTAL_MS) {
            // Son durumda tam çizgiyi bırak, fade out
            setTimeout(()=>{
                c.classList.remove('active');
                // Hafif yeniden başlat
                setTimeout(()=>runSectionECG(canvasEl),3000);
            },800);
            return;
        }

        cx.clearRect(0,0,cW,cH);

        // Scroll eden ECG: pozisyon zamana göre
        const speed = cW / TOUR_MS; // piksel/ms
        const frontX = (elapsed * speed) % cW;

        // Geçmişi çiz
        cx.save();
        cx.strokeStyle='#ff1744';
        cx.lineWidth=2;
        cx.shadowColor='#ff4081';
        cx.shadowBlur=12;
        cx.lineJoin='round';
        cx.lineCap='round';

        cx.beginPath();
        let started=false;
        for(let x=0;x<=frontX;x+=2) {
            const nx=x/cW;
            const phase=(nx*4)%1; // 4 ECG döngüsü ekran genişliğinde
            const y=midY+sectionEcgWave(phase);
            if(!started){cx.moveTo(x,y);started=true;} else cx.lineTo(x,y);
        }
        cx.stroke();

        // Önde parlak nokta
        const nxFront=frontX/cW;
        const frontPhase=(nxFront*4)%1;
        cx.beginPath();
        cx.arc(frontX,midY+sectionEcgWave(frontPhase),4,0,Math.PI*2);
        cx.fillStyle='#ff1744';
        cx.shadowBlur=22;
        cx.fill();
        cx.restore();

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

/* ================================================================
   5. ANA DÖNGÜ
   ================================================================ */
function tick(ts) {
    ctx.clearRect(0,0,W,H);
    if(appState==='login') renderLoginScene(ts);
    else renderHeartScene(ts);
    requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ================================================================
   6. BAŞLATMA
   ================================================================ */
computeCardGeometry();
setTimeout(()=>{cardDrawOn=true;cardDrawT0=performance.now();},400);

/* ================================================================
   7. TARİH INPUT
   ================================================================ */
const dateInput=document.getElementById('date-input');
dateInput.addEventListener('input',e=>{
    const d=e.target.value.replace(/\D/g,'').slice(0,8);
    let fmt=d;
    if(d.length>4) fmt=`${d.slice(0,2)}.${d.slice(2,4)}.${d.slice(4)}`;
    else if(d.length>2) fmt=`${d.slice(0,2)}.${d.slice(2)}`;
    e.target.value=fmt;
});
dateInput.addEventListener('keydown',e=>{if(e.key==='Enter') document.getElementById('login-btn').click();});

/* ================================================================
   8. GİRİŞ BUTONU
   ================================================================ */
document.getElementById('login-btn').addEventListener('click',()=>{
    const raw=dateInput.value.replace(/\D/g,'');
    const val=raw.length===8?`${raw.slice(0,2)}.${raw.slice(2,4)}.${raw.slice(4)}`:dateInput.value.trim();
    if(val!=='03.05.2026') {
        document.getElementById('error-msg').classList.remove('hidden');
        document.getElementById('entry-card').animate([
            {transform:'translateX(0)'},{transform:'translateX(-14px)'},
            {transform:'translateX(14px)'},{transform:'translateX(-8px)'},
            {transform:'translateX(8px)'},{transform:'translateX(0)'},
        ],{duration:420,easing:'ease-out'});
        return;
    }
    document.getElementById('error-msg').classList.add('hidden');
    const card=document.getElementById('entry-card');
    card.classList.remove('visible'); card.classList.add('fade-out');
    setTimeout(()=>{document.getElementById('login-overlay').style.display='none';},700);
    setTimeout(()=>{
        appState='heart';
        computeHeartGeometry(); positionHeartText();
        document.getElementById('app-scroll').classList.remove('hidden');
        heartAnimOn=true; heartDone=false; heartGlow=0;
        heartAnimT0=performance.now();
        initObservers();
    },900);
});

/* ================================================================
   9. DAKTILO FONKSİYONU
   ================================================================ */
function typewriter(el,text,speed,onDone) {
    el.classList.add('typing'); let i=0; el.textContent='';
    const timer=setInterval(()=>{
        el.textContent+=text[i]; i++;
        if(i>=text.length){clearInterval(timer);el.classList.remove('typing');if(onDone)onDone();}
    },speed);
}

/* ================================================================
   10. INTERSECTION OBSERVERS
   ================================================================ */
const SECTIONS = [
    {
        id: 'section-work',
        ecgId: 'ecg-work',
        imgId: 'img-work',
        lines: [
            {el:'type-work-1', text:'sevgilin bazen sana fark ettirmesede çalışırken fazla yorulabiliyor.'},
            {el:'type-work-2', text:'ama yinede sana olabildiğince vakit ayırmak istiyor.'},
        ]
    },
    {
        id: 'section-sleep',
        ecgId: 'ecg-sleep',
        imgId: 'img-sleep',
        lines: [
            {el:'type-sleep-1', text:'Bazen uykudan kaçamabilirim, sana vakit ayırmak isterken uyku beni anda yakalayabilir.'},
            {el:'type-sleep-2', text:'Hazırlıksız yakalanabilirim ve bu sana yalan konuştuğum yada seni sevmediğim anlamına gelmiyor...'},
        ]
    },
];

function initObservers() {
    SECTIONS.forEach(sec => {
        let fired = false;
        const section = document.getElementById(sec.id);
        const obs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if(entry.isIntersecting && !fired) {
                    fired = true;
                    obs.disconnect();

                    // 1. ECG başlat
                    const ecgCanvas = document.getElementById(sec.ecgId);
                    runSectionECG(ecgCanvas);

                    // 2. Görseli göster
                    setTimeout(()=>{
                        document.getElementById(sec.imgId).classList.add('visible');
                    }, 300);

                    // 3. Daktilo: ilk satır 900ms sonra
                    setTimeout(()=>{
                        typewriter(
                            document.getElementById(sec.lines[0].el),
                            sec.lines[0].text, 42,
                            ()=>{
                                setTimeout(()=>{
                                    typewriter(
                                        document.getElementById(sec.lines[1].el),
                                        sec.lines[1].text, 42
                                    );
                                },500);
                            }
                        );
                    }, 900);
                }
            });
        },{threshold:0.35});
        obs.observe(section);
    });
}

/* ================================================================
   11. ÇİÇEK SİPARİŞ MANTIĞI
   ================================================================ */

// Buket seçici
let selectedQty = 1;
document.querySelectorAll('.bouquet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.bouquet-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedQty = parseInt(btn.dataset.qty);
    });
});

// Sipariş Ver butonu
document.getElementById('order-btn').addEventListener('click', () => {
    const qtyText = selectedQty === 1
        ? '1 Buket — "Seni düşündüm"'
        : selectedQty === 2
        ? '2 Buket — "İkimiz için"'
        : '4 Buket — "Tüm sevgimle"';

    // Onay detaylarını doldur
    document.getElementById('success-detail').innerHTML = `
        <div style="margin-bottom:6px">🌸 <strong>Çiçek:</strong> Zambak</div>
        <div style="margin-bottom:6px">💐 <strong>Miktar:</strong> ${qtyText}</div>
        <div>🏠 <strong>Adres:</strong> Ev (kalbime en yakın olan yer)</div>
    `;

    // Uçuşan yaprakları başlat
    spawnPetals();

    // Overlay'i göster
    const overlay = document.getElementById('order-success');
    overlay.classList.remove('hidden');
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.5s ease';
    requestAnimationFrame(() => requestAnimationFrame(() => {
        overlay.style.opacity = '1';
    }));
});

// Uçuşan çiçek yaprakları
function spawnPetals() {
    const container = document.getElementById('success-petals');
    const emojis = ['🌸','🌺','🌷','💮','🌼','💕','✨'];
    for (let i = 0; i < 30; i++) {
        const petal = document.createElement('div');
        petal.classList.add('petal');
        petal.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        petal.style.left     = `${Math.random() * 100}%`;
        petal.style.top      = `${-20 - Math.random() * 100}px`;
        petal.style.fontSize = `${0.9 + Math.random() * 1.2}rem`;
        const duration = 4 + Math.random() * 5;
        const delay    = Math.random() * 3;
        petal.style.animationDuration = `${duration}s`;
        petal.style.animationDelay    = `${delay}s`;
        container.appendChild(petal);
    }
}

