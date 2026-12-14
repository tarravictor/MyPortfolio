'use strict';

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const toast=$('.toast');function say(t){toast.textContent=t;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('show'),2200)}
async function text(u){const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.text()}
async function copy(t){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
 const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}
async function copyFrom(btn,url){const l=btn.querySelector('span')||btn,o=l.textContent;try{await copy(await text(url));l.textContent='Copied';btn.classList.add('ok');say('SKILL.md copied')}catch(e){say('Copy failed, use .md instead')}
 setTimeout(()=>{l.textContent=o;btn.classList.remove('ok')},1500)}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>copyFrom(b,b.dataset.copy)));
const q=$('.search'),cnt=$('.count'),none=$('.none');let cur='all';
function apply(){const t=q.value.toLowerCase().trim();let n=0;
 $$('.row').forEach(r=>{const ok=(cur==='all'||r.dataset.cat===cur)&&(!t||r.textContent.toLowerCase().includes(t));r.hidden=!ok;if(ok)n++});
 $$('.grp').forEach(g=>g.hidden=!$$('.row',g).some(r=>!r.hidden));
 cnt.textContent=n===$$('.row').length?`${n} skills`:`${n} of ${$$('.row').length} skills`;none.style.display=n?'none':'block'}
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));cur=b.dataset.f;apply()}));
q.addEventListener('input',apply);
document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==q&&!$('dialog').open){e.preventDefault();q.focus()}});
apply();
const d=$('dialog');
$('.close').onclick=()=>d.close();
d.addEventListener('click',e=>{if(e.target===d)d.close()});
d.addEventListener('close',()=>{if(location.hash.startsWith('#skill-'))history.replaceState(null,'',location.pathname+location.search)});
async function open_(r,push=true){const n=r.dataset.name,md=`library/${n}-SKILL.md`;
 d.className=[...r.classList].find(c=>c.startsWith('c-'))||'';$('#di').replaceChildren($('.ico svg',r).cloneNode(true));$('#dt').textContent=n;$('#dc').textContent=r.dataset.cat;$('#dw').textContent=$('.ds',r).textContent.trim();
 $('#dz').href=`library/${n}.zip`;$('#dz span').textContent=`Download skill (.zip, ${r.dataset.zsize})`;
 $('#dm').href=md;$('#ds').href=r.dataset.src;
 $('#dmeta').textContent=`SKILL.md, ${r.dataset.kb} KB. From ${r.dataset.from}. Zip SHA-256: ${r.dataset.sha}`;
 const ex=r.dataset.extra;$('#dn').hidden=!ex;if(ex)$('#dn').textContent=`Also uses: ${ex}. Copying SKILL.md alone won't work, download the zip.`;
 const pre=$('#dp');pre.textContent='Loading…';if(push)history.replaceState(null,'','#skill-'+n);
 d.showModal();$('.dbody').scrollTop=0;
 try{pre.textContent=await text(md)}catch(e){pre.textContent="Couldn't load SKILL.md. If you're offline, open it once while online first."}
 $('#dcopy').onclick=()=>copyFrom($('#dcopy'),md)}
$$('.row').forEach(r=>r.addEventListener('click',e=>{if(e.target.closest('.ac'))return;open_(r)}));
if(location.hash.startsWith('#skill-')){const r=document.getElementById(location.hash.slice(1));if(r)open_(r,false)}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let dp=null;const ib=$('#install');const sa=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;if(!sa)ib.hidden=false});
if(ios&&!sa)ib.hidden=false;
ib.addEventListener('click',async()=>{if(dp){dp.prompt();const r=await dp.userChoice;dp=null;if(r.outcome==='accepted')ib.hidden=true}else if(ios)say('In Safari: Share, then Add to Home Screen')});
addEventListener('appinstalled',()=>{ib.hidden=true});
const net=()=>document.body.classList.toggle('is-off',!navigator.onLine);addEventListener('online',net);addEventListener('offline',net);net();
