import { COMPOSER_AREAS, PALETTE_AREA } from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'

const key='window-color.v1'
const rainbow='conic-gradient(from 90deg,red,#ff0,lime,cyan,blue,magenta,red)'
const valid=x=>/^#[a-f0-9]{6}$/i.test(x)
function rgb(hex){return hex.slice(1).match(/../g).map(x=>parseInt(x,16))}
function hsv(hex){
 const [r,g,b]=rgb(hex), v=Math.max(r,g,b), d=v-Math.min(r,g,b)
 const h=!d?0:v===r?(g-b)/d:v===g?2+(b-r)/d:4+(r-g)/d
 return [(h+6)%6,v?d/v:0,v]
}
function hex(h,s,v){if(v>255){s*=(510-v)/255;v=255}return '#'+[5,3,1].map(n=>{const k=(n+h)%6;return Math.round(v*(1-s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('')}
export default {id:'window-color',name:'Window Color',register(ctx){
 const sheet=document.createElement('style');document.head.append(sheet)
 let saved=sessionStorage.getItem(key), panel=null
 function paint(c){
  if(!valid(c)){sheet.textContent='';return}
  const luminance=channels=>channels.reduce((a,x,i)=>a+[.2126,.7152,.0722][i]*(x<=10?x/3294.6:((x/255+.055)/1.055)**2.4),0)
  const light=luminance(rgb(c))>.179, ink=light?'#000':'#fff'
  const [h,s,v]=hsv(c)
  const shade=hex(h,Math.min(1,s*2.6),Math.round(v*.54))
  const tint=rgb(c).map(x=>Math.round(x+(255-x)*(light?.45:.16)))
  const bubble=`rgb(${tint.join(',')})`, bubbleInk=luminance(tint)>.179?'#000':'#fff'
  sheet.textContent=`[data-slot="aui_thread-viewport"]{
   background-color:${c}!important;color:${ink};--ui-base:${ink};--ui-text-primary:${ink};--dt-foreground:${ink};--foreground:${ink};--portal-text-primary:${ink};--ui-bg-editor:${c};--dt-card:${c};--card:${c};
   --ui-text-secondary:color-mix(in srgb,${ink} 82%,transparent);--ui-text-tertiary:var(--ui-text-secondary);
  }
  [data-slot="aui_thread-viewport"] .composer-human-message{
   --dt-user-bubble:${bubble};background-color:var(--dt-user-bubble)!important;color:${bubbleInk}!important;
   border-color:color-mix(in srgb,${ink} 13%,transparent)!important;
  }
  [data-wc-caption]{--wc-caption:${shade}}
  :root.dark [data-wc-caption],:root[data-theme="dark"] [data-wc-caption]{--wc-caption:color-mix(in srgb,${shade} 45%,white)}`
 }
 paint(saved)
 function open(){
  if(panel)return
  const d=panel=document.createElement('dialog');d.id='wc-picker'
  d.innerHTML=`<style>
  #wc-picker{position:fixed;inset:0;margin:auto;padding:20px;width:min(304px,94vw);max-height:94vh;overflow:auto;box-sizing:border-box;border:1px solid #0002;background:#fff;color:#21232c;color-scheme:light;border-radius:20px;box-shadow:0 12px 56px #0003;font:14px/1.4 system-ui;-webkit-app-region:no-drag;user-select:none}
  #wc-picker::backdrop{background:transparent}#wc-picker .row{display:flex;align-items:center;gap:8px;justify-content:space-between}
  #wc-picker .disc{margin:18px auto;width:min(212px,60vw,42vh);aspect-ratio:1;border-radius:50%;position:relative;touch-action:none;cursor:crosshair;background:radial-gradient(circle closest-side,white,transparent),${rainbow};box-shadow:0 0 0 1px #0001}
  #wc-picker i{position:absolute;width:15px;height:15px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid white;box-shadow:0 0 0 1px #0009,0 1px 4px #0006;pointer-events:none}
  #wc-picker input[type=range]{appearance:none;width:100%;border-radius:10px;height:12px;margin:12px 0 18px;cursor:pointer}
  #wc-picker input::-webkit-slider-thumb{appearance:none;background:white;border:1px solid #777;width:19px;height:19px;border-radius:50%;box-shadow:0 1px 4px #0003}
  #wc-picker input[type=text]{width:93px;padding:5px 8px;border:1px solid #ccd0d8;border-radius:8px;font:14px monospace;user-select:text}
  #wc-picker button{background:#f1f2f5;color:#222531;padding:7px 13px;border-radius:9px;cursor:pointer;font-weight:500}#wc-picker button:hover{filter:brightness(.93)}#wc-picker button:last-child{background:#242631;color:white}#wc-picker button:first-child{background:transparent;margin-right:auto;padding-left:0}#wc-picker button:disabled{opacity:.45}
  #wc-picker .saved{margin-top:16px;padding-top:12px;border-top:1px solid #e5e6ec}
  #wc-picker .gridwc{display:grid;grid-template-columns:repeat(7,1fr);gap:7px;max-height:124px;overflow:auto;padding:4px;margin:5px -4px 0}
  #wc-picker .saved button{display:grid;place-items:center;padding:0;margin:0;width:100%;aspect-ratio:1;border-radius:7px;box-shadow:inset 0 0 0 1px #0002;color:#252832;cursor:pointer}
  #wc-picker .saved button:hover{filter:none;outline:2px solid #92949d;outline-offset:1px}
  #wc-picker .saved button[aria-pressed=true]{outline:2px solid #262832;outline-offset:1px}
  #wc-picker .saved .plus{font:22px/1 system-ui;border:1px dashed #9397a3;background:#f7f8fa;box-shadow:none}
  #wc-picker .saved .edit{width:auto;aspect-ratio:auto;color:#545969;background:none;font-size:12px;box-shadow:none;padding:2px 4px}
  #wc-picker .edit[hidden]{display:none}
  </style><div class="row"><strong style="font-size:16px">Chat background</strong><span style="font-size:12px;color:#626575">This window only</span></div>
  <div class="disc" tabindex="0" role="group" aria-label="Color wheel. Left and right change hue, up and down change saturation."><i></i></div>
  <div class="row"><label for="wc-value">Brightness</label><output></output></div><input id="wc-value" type="range" min="0" max="510">
  <div class="row"><span style="width:26px;height:26px;border-radius:8px;border:1px solid #0002"></span><small style="flex:1;font-variant-numeric:tabular-nums"></small><input type="text" aria-label="Hex color" maxlength="7" spellcheck="false"></div>
  <div class="saved"><div class="row"><strong style="font-size:13px">Saved colors</strong><button class="edit" type="button" hidden>Edit</button></div><div class="gridwc"><button type="button" class="plus" title="Save current color" aria-label="Save current color">+</button></div><div role="status" style="font-size:12px;color:#626575"></div></div>
  <div class="row actions" style="margin-top:18px"><button>Reset</button><button>Cancel</button><button>Apply</button></div>`
  d.setAttribute('aria-label','Chat background');document.body.append(d)
  const q=x=>d.querySelector(x),wheel=q('.disc'),bar=q('input'),field=q('[type=text]'),chip=q('.row span[style*="width"]'),[reset,cancel,apply]=d.querySelectorAll('.actions button')
  let [h,s,v]=hsv(valid(saved)?saved:'#e4ecff')
  const prior=JSON.parse(sessionStorage.getItem(key+'.wheel')||'null')
  if(Array.isArray(prior)&&prior.length===3&&prior.every(Number.isFinite)&&hex(...prior)===saved)[h,s,v]=prior
  const prefix='hermes.window-color.preset.',grid=q('.gridwc'),plus=q('.plus'),edit=q('.edit'),status=q('[role=status]')
  let editing=false
  function mark(){
   plus.disabled=apply.disabled
   for(const el of grid.querySelectorAll('[data-swatch]'))el.setAttribute('aria-pressed',String(!editing&&el.dataset.swatch===hex(h,s,v)))
  }
  function renderGrid(){
   const colors=Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&valid(k.slice(prefix.length))).sort((a,b)=>Number(localStorage.getItem(a))-Number(localStorage.getItem(b)))
   if(!colors.length)editing=false
   edit.hidden=!colors.length;edit.textContent=editing?'Done':'Edit';plus.style.display=editing?'none':'grid'
   grid.replaceChildren(plus)
   for(const k of colors){
    const color=k.slice(prefix.length),b=document.createElement('button');b.type='button';b.dataset.swatch=color;b.style.background=color
    b.title=(editing?'Remove ':'Preview ')+color.toUpperCase();b.setAttribute('aria-label',b.title)
    if(editing){b.textContent='×';b.style.cssText+=';font-size:19px;color:white;text-shadow:0 1px 3px black,0 0 2px black'}
    b.onclick=()=>{if(editing){localStorage.removeItem(k);renderGrid();return}
     ;[h,s,v]=hsv(color);update()}
    grid.append(b)
   }
   status.textContent=editing?'Click a square to remove it.':'';mark()
  }
  edit.onclick=()=>{editing=!editing;renderGrid()}
  plus.onclick=()=>{const c=hex(h,s,v),k=prefix+c,duplicate=localStorage.getItem(k)!==null
   try{if(!duplicate)localStorage.setItem(k,String(Date.now()))}catch{status.textContent='Could not save this color.';return}
   renderGrid();grid.querySelector(`[data-swatch="${c}"]`)?.scrollIntoView({block:'nearest'});status.textContent=duplicate?'Already saved.':'Saved for all windows.'}
  function sync(e){if(!e.key||e.key.startsWith(prefix))renderGrid()}
  window.addEventListener('storage',sync);d.cleanup=()=>window.removeEventListener('storage',sync)
  function update(preview=true){const c=hex(h,s,v),a=h*Math.PI/3
   q('i').style.cssText=`left:${50+50*s*Math.cos(a)}%;top:${50+50*s*Math.sin(a)}%;background:${c}`
   bar.value=v;bar.style.background=`linear-gradient(to right,black,${hex(h,s,255)} 50%,white)`;q('output').textContent=Math.round(v/5.1)+'%'
   chip.style.background=c;q('small').textContent='RGB '+rgb(c).join(', ');field.value=c.toUpperCase();apply.disabled=false
   mark();if(!editing)status.textContent='';if(preview)paint(c)
  }
  function point(e){if(v===510||v===0)v=255;const r=wheel.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
   h=(Math.atan2(y,x)*3/Math.PI+6)%6;s=Math.min(1,2*Math.hypot(x,y)/r.width);update()}
  wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);point(e)};wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))point(e)}
  wheel.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();h=(h+6+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)/60)%6;s=Math.max(0,Math.min(1,s+(e.key==='ArrowUp'?.02:e.key==='ArrowDown'?-.02:0)));update()}
  bar.oninput=()=>{v=+bar.value;update()};field.oninput=()=>{const c='#'+field.value.trim().replace(/^#/,'');apply.disabled=!valid(c);mark();if(!apply.disabled){[h,s,v]=hsv(c);update()}}
  function finish(c){saved=c;if(c)sessionStorage.setItem(key+'.wheel',JSON.stringify([h,s,v]));else sessionStorage.removeItem(key+'.wheel');if(c)sessionStorage.setItem(key,c);else sessionStorage.removeItem(key);d.close()}
  reset.onclick=()=>finish(null);cancel.onclick=()=>d.close();apply.onclick=()=>finish(hex(h,s,v))
  d.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===field){e.preventDefault();apply.click()}}
  d.onclose=()=>{d.cleanup();paint(saved);d.remove();panel=null};renderGrid();update(false);d.showModal()
 }
 ctx.onDispose(()=>{panel?.cleanup();panel?.remove();sheet.remove()})
 ctx.register({id:'color',area:COMPOSER_AREAS.actions,render:()=>jsx('button',{type:'button',title:'Chat background','aria-label':'Chat background',onClick:open,style:{width:24,height:24,display:'grid',placeItems:'center',cursor:'pointer',flexShrink:0},children:jsx('span',{style:{width:16,height:16,borderRadius:'50%',background:`radial-gradient(white,transparent 70%),${rainbow}`,boxShadow:'0 0 0 1px #8885'}})})})
 ctx.register({id:'choose',area:PALETTE_AREA,data:{id:'window-color.choose',label:'Chat background',run:open}})
}}
