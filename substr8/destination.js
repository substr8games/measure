/* MAINFRAME Remote Instruments Rev01 */
/* SUBSTR8.Games: public read-only view of SNIPE's independent publication register. */
(()=>{'use strict';
const base='https://raw.githubusercontent.com/substr8games/substr8games.github.io/main/substr8/';
const idOK=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9_-]{0,127}$/.test(id);
const make=(tag,text='',cls='')=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el;};
const imagePath=(path,id)=>typeof path==='string'&&path.startsWith('images/articles/'+id+'/')&&/^[a-zA-Z0-9_.\/-]+$/.test(path)&&!path.includes('..')&&!path.includes('//');
const assetUrl=path=>base+path.split('/').map(encodeURIComponent).join('/');
async function getJSON(url){const res=await fetch(url,{cache:'no-store',credentials:'omit'});if(!res.ok){const e=Error('HTTP '+res.status);e.status=res.status;throw e;}return res.json();}
function video(value){try{const u=new URL(value);if(u.protocol!=='https:')return null;const h=u.hostname.toLowerCase().replace(/^www\./,'');let id=h==='youtu.be'?u.pathname.split('/')[1]:['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(h)?(u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/)?.[1]):null;return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null;}catch{return null;}}
function iframe(id){const f=make('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id;f.title='YouTube video';f.loading='lazy';f.allow='accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';return f;}
function frame(p){const a=make('article','','substr8-post');a.id='substr8-post-'+p.id;const meta=make('div','','substr8-post-meta');const title=make('a',p.title||'View post');title.href='#/substr8/'+p.id;meta.append(title,make('time',p.date||p.published||''));a.append(meta);return a;}
async function remotePost(item,render){if(item.content!==`articles/${item.id}.json`)throw Error('Invalid post path');const p=await getJSON(assetUrl(item.content));if(p.schema!=='phi-labs.article.v1'||p.type!=='article'||p.id!==item.id||typeof p.markdown!=='string')throw Error('Invalid post record');const a=frame(p);a.querySelector('.substr8-post-meta').classList.add('article-head');const body=make('div','','substr8-post-body article-body article-content');const t=document.createElement('template');t.innerHTML=render(p.markdown); // native Measure Markdown renderer escapes input.
 const owned=new Set((Array.isArray(p.images)?p.images:[]).map(x=>x?.path).filter(x=>imagePath(x,p.id)));
 for(const img of t.content.querySelectorAll('img')){const src=img.getAttribute('src')||'';if(owned.has(src)){img.src=assetUrl(src);}else if(!/^https:\/\//i.test(src)){img.removeAttribute('src');}img.loading='lazy';img.decoding='async';}
 for(const par of t.content.querySelectorAll('p')){const text=par.textContent.trim();const directive=text.match(/^(?:::youtube|youtube:)\s+(\S+)$/i);const links=par.querySelectorAll('a[href]');const url=directive?.[1]||(links.length===1&&text===links[0].textContent.trim()?links[0].getAttribute('href'):text);const id=video(url);if(id)par.replaceWith(iframe(id));}
 body.append(t.content);a.append(body);a.__remoteInstruments=Array.isArray(p.interactiveMedia)?p.interactiveMedia.filter(r=>r?.type==='remote-instrument'):[];return a;
}
window.Substr8Destination={async mount(target,id,render){if(!target)return;const list=make('div','Loading SUBSTR8 posts…','substr8-post-list');target.prepend(list);if(id){const back=make('a','← All SUBSTR8 posts','substr8-return');back.href='#/substr8';target.insertBefore(back,list);}try{
 const c=await getJSON(base+'manifest.json');
 if(c.schema!=='phi-labs.publication-manifest.v1'||c.version!==1||!Array.isArray(c.items))throw Error('Invalid SUBSTR8 manifest');
 const items=c.items.filter(p=>p&&p.type==='article'&&p.section==='substr8'&&idOK(p.id)&&(!id||p.id===id)).sort((a,b)=>String(b.published||b.date||'').localeCompare(String(a.published||a.date||''))||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
 if(!target.isConnected)return;list.replaceChildren();if(!items.length){list.append(make('p',id?'Post not found.':'No posts yet.'));return;}
 // Preserve chronological order, load at most four records concurrently.
 let next=0;const slots=items.map(()=>make('div','Loading post…'));list.append(...slots);
 await Promise.all(Array.from({length:Math.min(4,items.length)},async()=>{while(next<items.length){const i=next++;try{const a=await remotePost(items[i],render);if(slots[i].isConnected){slots[i].replaceWith(a);const records=a.__remoteInstruments;if(records?.length){window.MeasureInteractiveMedia.mount(a,records);const observer=new MutationObserver(()=>{if(!a.isConnected){observer.disconnect();window.MeasureInteractiveMedia.unmount(a);}});observer.observe(document.body,{childList:true,subtree:true});}delete a.__remoteInstruments;}}catch(e){if(slots[i].isConnected)slots[i].textContent='Post unavailable: '+(items[i].title||items[i].id)+' ('+e.message+')';}}}));
 }catch(e){if(target.isConnected)list.textContent='SUBSTR8 posts unavailable: '+e.message;}}};
})();
