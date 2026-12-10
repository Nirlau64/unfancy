import { palettes, scenes, steamScenes } from '../assets/pixel-corner/scenes.mjs';

const dayFormat = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit'
});
// The daily draw is limited to shipped game motifs, not preview/demo scenes.
const sceneKeys = [...new Set(['lol', ...Object.values(steamScenes)])]
    .filter(key => Object.hasOwn(scenes, key));
const paletteKeys = Object.keys(palettes);
const controllers = new WeakMap();

export function berlinDay(date = new Date()) {
    const parts = Object.fromEntries(dayFormat.formatToParts(date).map(({ type, value }) => [type, value]));
    return [parts.year, parts.month, parts.day].join('-');
}

export function hash(value) {
    let n = 2166136261;
    for (const char of value) n = Math.imul(n ^ char.codePointAt(0), 16777619);
    n ^= n >>> 16;
    n = Math.imul(n, 0x85ebca6b);
    n ^= n >>> 13;
    return n >>> 0;
}

export function selectPixelArt({
    appId = '', trackKey = '', date = new Date(), mapping = steamScenes
} = {}) {
    const day = berlinDay(date);
    const mapped = Object.hasOwn(mapping, appId) ? mapping[appId] : null;
    const scene = mapped && Object.hasOwn(scenes, mapped)
        ? mapped : sceneKeys[hash('scene:' + day) % sceneKeys.length];
    const palette = paletteKeys[hash(trackKey ? 'track:' + trackKey : 'palette:' + day) % paletteKeys.length];
    return { scene, palette };
}


const pastureColor = {
    dusk:['#27373d','#3a5050','#4f6455'], moss:['#283a33','#3e5845','#567054'],
    neon:['#263747','#394b5a','#53635c'], amber:['#3c3b2e','#5a5539','#75694a']
};
const SVG = 'http://www.w3.org/2000/svg';
const surfaceMarkup = `
    <defs>
      <filter id="paper-blur"><feGaussianBlur stdDeviation="9"/></filter>
      <clipPath id="paper-sheet-clip" clipPathUnits="userSpaceOnUse"><polygon id="paper-sheet-shape"/></clipPath>

    <linearGradient id="paper-tone" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#343c39"/><stop offset=".18" stop-color="#59645b"/>
      <stop offset=".42" stop-color="#a8ad94"/><stop offset=".68" stop-color="#ece6cc"/>
      <stop offset="1" stop-color="#ada68d"/>
    </linearGradient>
    <linearGradient id="paper-top-shade" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".67"/>
    </linearGradient>
  </defs>
    <polygon id="paper-shadow-shape" fill="#06070bf0" filter="url(#paper-blur)" aria-hidden="true"/>
    <foreignObject id="paper-page-box" x="0" y="0" width="100%" height="100%" clip-path="url(#paper-sheet-clip)">
    </foreignObject>
    <g id="paper-fold" aria-hidden="true">
      <polygon id="paper-shading" fill="url(#paper-top-shade)"/>
      <polygon id="paper-seam" fill="#343c39"/>
      <polygon id="paper-underside" fill="url(#paper-tone)" stroke="#bfb79f" stroke-width="1.25" stroke-linejoin="round"/>
    </g>

`;

function mount() {
    const body = document.body;
    const root = document.documentElement;
    const shell = ['.main-card', '#page-announcer', 'body > footer']
        .map(selector => body.querySelector(selector)).filter(Boolean);
    if (!shell.length) return null;
    const y = window.scrollY;
    const back = document.createElement('section');
    back.id = 'paper-back';
    back.setAttribute('aria-label','Pixelbild hinter der Seite');
    back.inert = true;
    const stage = document.createElement('div');
    stage.className = 'pixel-habitat';
    stage.setAttribute('role','img');
    back.append(stage);
    const credits = document.createElement('small');
    credits.className = 'pixel-credits';
    credits.hidden = true;
    const riotPolicy = document.createElement('a');
    riotPolicy.href = 'https://www.riotgames.com/en/legal';
    riotPolicy.target = '_blank';
    riotPolicy.rel = 'noopener noreferrer';
    riotPolicy.textContent = 'Legal Jibber Jabber';
    credits.append('Inoffizielle League-of-Legends-Fanart nach Riot Games’ ', riotPolicy,
        '. Nicht von Riot Games unterstützt oder gesponsert.');
    back.append(credits);
    const surface = document.createElementNS(SVG,'svg');
    surface.id = 'paper-surface';
    surface.innerHTML = surfaceMarkup;
    const find = id => surface.querySelector('#' + id);
    const pageBox = find('paper-page-box');
    const sheetShape = find('paper-sheet-shape');
    const seam = find('paper-seam');
    const fold = find('paper-fold');
    const shade = find('paper-shading');
    const shadow = find('paper-shadow-shape');
    const underside = find('paper-underside');
    const tone = find('paper-tone');
    const shadeTone = find('paper-top-shade');
    const face = document.createElement('div');
    face.id = 'paper-front';
    const content = document.createElement('div');
    content.className = 'paper-front-content';
    face.append(content);
    pageBox.append(face);
    const button = (id, label) => {
        const node = document.createElement('button');
        node.type = 'button';
        node.id = id;
        node.setAttribute('aria-label', label);
        return node;
    };
    const toggle = button('paper-toggle','Papierecke aufziehen');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-controls',back.id);
    const close = button('paper-close','Seite zurückklappen');
    close.hidden = true;
    close.textContent = '×';
    const active = document.activeElement;
    body.insertBefore(back,shell[0]);
    body.insertBefore(surface,shell[0]);
    body.append(toggle,close);
    content.append(...shell);
    root.classList.add('paper-active');
    if (content.contains(active)) active.focus({preventScroll:true});
    face.scrollTop = y;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(pointer: coarse)');
    const events = new AbortController();
    const listen = target => (type, listener) => target.addEventListener(type,listener,{signal:events.signal});
    const onWindow=listen(window), onToggle=listen(toggle), onClose=listen(close);
    let frameId,clickTimer,pendingData={},lastImage='';
    function renderHabitat() {
        const date=new Date(), p=selectPixelArt({...pendingData,date}), day=berlinDay(date);
        const key=day+':'+p.scene+':'+p.palette;
        if(key===lastImage)return;
        lastImage=key;
        const ink=['#262a28','#373c35',palettes[p.palette][3],'#bdb595','#e1d8b8'];
        const ground=pastureColor[p.palette];
        for(let i=0;i<ground.length;i++) back.style.setProperty('--grass-'+(i+1),ground[i]);
        stage.replaceChildren();
        const isHunt=p.scene==='hunt';
        const scene=scenes[p.scene], herd=scene.sprites;
        stage.setAttribute('aria-label','Pixel-Szene: '+scene.label);
        const slots=[[-9,-5],[11,6],[-4,13],[10,-12]];
        back.classList.toggle('is-hunt',isHunt);
        back.classList.toggle('is-lol',p.scene==='lol');
        credits.hidden=p.scene!=='lol';
        herd.forEach(({pixels,detail,size,colors=ink,grid=16,fixed=false,role,offset,tilt=0},i)=>{
            const seed=day+':'+(isHunt?'darrow':p.scene)+':'+i;
            const h=k=>hash(seed+':'+k);
            const [dx,dy]=offset ?? (isHunt ? (fixed?[-16,-12]:[16,13]) : herd.length>1 ? slots[i%slots.length] : [0,0]);
            const node=document.createElement('canvas');
            const pixelScale=detail ? 2 : 1;
            node.width=node.height=grid*pixelScale;
            node.setAttribute('aria-hidden','true');
            node.className='habitat-sprite'+(role?' '+role:'');
            node.style.left=(50+dx+(h('x')%1101-550)/100)+'%';
            node.style.top=(50+dy+(h('y')%1001-500)/100)+'%';
            node.style.setProperty('--scale',size);
            node.style.setProperty('--heading',(tilt+(fixed?0:isHunt?h('yaw')%13-6:h('yaw')%27-13))+'deg');
            node.style.setProperty('--mirror',fixed||isHunt||h('mirror')%2===0?'1':'-1');
            const ctx=node.getContext('2d');
            if(ctx){
                for(const [x,y,w,b,c] of pixels){
                    ctx.fillStyle=colors[c];
                    ctx.fillRect(x*pixelScale,y*pixelScale,w*pixelScale,b*pixelScale);
                }
                if(detail) for(const [x,y,w,b,c] of detail){ctx.fillStyle=colors[c];ctx.fillRect(x,y,w,b);}
            }
            stage.append(node);
        });
    }
    renderHabitat();
    let drag=null, animation=null, opened=false, depth=0, angle=Math.PI/4, ignoreClick=false;
    let width=innerWidth,height=innerHeight,lastDraw='',pendingDrag=null;
    const base=()=>Math.min(43,Math.max(31,width*.055));
    const box=()=>[[0,0],[width,0],[width,height],[0,height]];
    const scale=()=>width+height;
    const evalPoint=(p,n)=>p[0]*n[0]+p[1]*n[1];
    function cut(points,n,c,above) {
        const out=[];
        for(let i=0;i<points.length;i++){
            const a=points[i],b=points[(i+1)%points.length];
            const da=evalPoint(a,n)-c,db=evalPoint(b,n)-c;
            const ia=above?da>=0:da<=0,ib=above?db>=0:db<=0;
            if(ia)out.push(a);
            if(ia!==ib){const t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}
        }
        return out;
    }
    const coords=points=>points.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ');
    function line(gradient,x1,y1,x2,y2){
        for(const [k,v] of Object.entries({x1,y1,x2,y2}))gradient.setAttribute(k,v);
    }
    function draw(d,a){
        depth=d;angle=a;
        const key=[d.toFixed(1),a.toFixed(3),width,height].join(':');
        if(key===lastDraw)return;
        lastDraw=key;
        if(d>=scale()){
            pageBox.style.visibility='hidden';
            fold.style.visibility='hidden';
            shadow.setAttribute('points','');
            seam.setAttribute('points','');
            return;
        }
        pageBox.style.visibility='';
        fold.style.visibility='';
        const n=[Math.cos(a),Math.sin(a)], tip=evalPoint([width,height],n);
        const fraction=Math.min(1,d/scale()), lifted=tip*fraction, c=tip-lifted;
        // Both shapes are updated on the same SVG surface. The opaque 3 px
        // underlap also hides the anti-aliased edges during fast direction changes.
        const inset=2.1;
        const sheet=cut(box(),n,c-inset,false);
        sheetShape.setAttribute('points',coords(sheet));
        seam.setAttribute('points',coords(cut(cut(box(),n,c-inset-1.6,true),n,c+1.3,false)));
        const removed=cut(box(),n,c,true);
        const flap=removed.map(([x,y])=>{
            const offset=evalPoint([x,y],n)-c;
            const arch=Math.sin(Math.PI*.72*offset/Math.max(1,lifted))*Math.min(lifted*.18,82);
            return [x+n[0]*(arch-2*offset),y+n[1]*(arch-2*offset)];
        });
        underside.setAttribute('points',coords(flap));
        shadow.setAttribute('points',coords(flap.map(([x,y])=>[x+9,y+13])));
        const band=Math.min(58,Math.max(12,lifted*.65));
        shade.setAttribute('points',coords(cut(sheet,n,c-band,true)));
        const o=[n[0]*c,n[1]*c];
        line(shadeTone,o[0]-n[0]*band,o[1]-n[1]*band,o[0],o[1]);
        const span=Math.min(490,Math.max(12,lifted*.78));
        line(tone,o[0],o[1],o[0]-n[0]*span,o[1]-n[1]*span);
    }
    function finish(next){
        animation=null;opened=next;
        pageBox.style.opacity='';fold.style.opacity='';
        draw(next?scale():base(),Math.PI/4);
        toggle.setAttribute('aria-expanded',String(next));
        face.inert=next;back.inert=!next;
        close.hidden=!next;toggle.hidden=next;
        (next?close:toggle).focus({preventScroll:true});
    }
    function animate(next){
        animation={from:depth/scale(),to:next?1:base()/scale(),angle,started:performance.now(),
            duration:reduced.matches?210:next?920:690,next};
    }
    function smooth(t){return t*t*(3-2*t);}
    function frame(now){
        if(animation){
            const {from,to,started,duration,next}=animation;
            const t=Math.max(0,Math.min(1,(now-started)/duration));
            if(t===1){finish(next);} else if(reduced.matches){
                draw(base(),Math.PI/4);
                pageBox.style.opacity=String(next?1-smooth(t):smooth(t));
                fold.style.opacity=pageBox.style.opacity;
            }else{
                const pace=next? .68*smooth(t)+.32*t*t : 1-Math.pow(1-t,2.4);
                const sway=Math.sin(t*Math.PI)*(next?.44:-.24)+Math.sin(t*2*Math.PI)*.06;
                draw(scale()*(from+(to-from)*pace),animation.angle*(1-t)+(Math.PI/4)*t+sway);
            }
        }else if(drag && pendingDrag){
            draw(pendingDrag.depth,pendingDrag.angle);
            pendingDrag=null;
        }else if(!opened&&!drag&&!reduced.matches&&!document.hidden){
            const phase=now%4400;
            const lift=phase<1300?Math.sin(Math.PI*phase/1300)**2:0;
            draw(base()+lift*10,Math.PI/4+lift*.16);
        }
        frameId=requestAnimationFrame(frame);
    }
    onWindow('resize',()=>{
        const fraction=depth/scale();
        width=innerWidth;height=innerHeight;lastDraw='';
        draw(opened&&!animation?scale():animation||drag?scale()*fraction:base(),angle);
    });
    onToggle('pointerdown',function(e){
        if(opened||animation||e.button!==0||drag)return;
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
        this.setPointerCapture(e.pointerId);
    });
    // Listen above the corner so releasing beyond it still completes the gesture.
    onWindow('pointermove',e=>{
        if(drag?.id!==e.pointerId)return;
        const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
        if(Math.hypot(dx,dy)>9)drag.moved=true;
        if(!drag.moved)return;
        const a=Math.max(.31,Math.min(1.23,Math.atan2(Math.max(24,dy),Math.max(24,dx))));
        pendingDrag={depth:Math.min(scale()-15,base()+Math.max(0,dx+dy)*1.33),angle:a};
    });
    function release(e){
        if(drag?.id!==e.pointerId)return;
        const moved=drag.moved;drag=null;
        if(pendingDrag){draw(pendingDrag.depth,pendingDrag.angle);pendingDrag=null;}
        if(moved||e.type==='pointercancel'){
            ignoreClick=true;clearTimeout(clickTimer);clickTimer=setTimeout(()=>{ignoreClick=false;},100);
            animate(e.type!=='pointercancel'&&depth-base()>(mobile.matches?82:104));
        }
    }
    onWindow('pointerup',release);
    onWindow('pointercancel',release);
    onToggle('click',()=>{if(!ignoreClick&&!animation&&!opened)animate(true);});
    onClose('click',()=>{if(!animation)animate(false);});
    onWindow('keydown',e=>{if(e.key==='Escape'&&(opened||animation?.next)){e.preventDefault();animate(false);}});
    draw(base(),angle);
    frameId=requestAnimationFrame(frame);

    return {
        version:0,
        update(update) { pendingData={...pendingData,...update}; renderHabitat(); },
        destroy() {
            const scroll=face.scrollTop, focus=document.activeElement;
            events.abort();
            cancelAnimationFrame(frameId);
            clearTimeout(clickTimer);
            for (const elem of shell) body.insertBefore(elem,surface);
            surface.remove(); back.remove(); toggle.remove(); close.remove();
            root.classList.remove('paper-active');
            window.scrollTo({top:scroll,behavior:'instant'});
            if (shell.some(element=>element.contains(focus))) focus.focus({preventScroll:true});
        }
    };
}

export function beginPixelCornerUpdate(home) {
    if (!home) return () => {};
    let controller = controllers.get(home);
    if (!controller) {
        controller=mount();
        if (!controller) return () => {};
        controllers.set(home,controller);
        activeHome=home;
    }
    const version=++controller.version;
    return update=>{
        if(home.isConnected && controllers.get(home)===controller && version===controller.version) controller.update(update);
    };
}

let activeHome;
export function cleanupPixelCorner() {
    if(!activeHome)return;
    controllers.get(activeHome)?.destroy();
    controllers.delete(activeHome);
    activeHome=undefined;
}
