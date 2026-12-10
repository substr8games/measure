/* MAINFRAME Remote Instruments Rev01 */
/* The Measure / Interactive Media Pipeline Rev02 — isolated HTML instruments. */
(function installInteractiveMedia(global) {
  'use strict';
  const registry = new Map();
  const mounted = new WeakMap();
  let active = null;
  const make = (tag, cls, text) => { const e = document.createElement(tag); if(cls)e.className=cls; if(text!==undefined)e.textContent=text; return e; };
  const button = (text, action) => { const e=make('button','tm-im-button',text); e.type='button'; e.addEventListener('click',action); return e; };
  const css = `
.tm-im{margin:1.5rem 0;color:inherit;min-width:0;box-sizing:border-box;font:inherit}.article-shell>.tm-im{max-width:var(--article-width);margin-inline:auto}.tm-im [hidden],.tm-im-dialog [hidden]{display:none!important}
.tm-im-button{font:inherit;font-size:.75rem;letter-spacing:.08em;color:inherit;background:transparent;border:1px solid currentColor;padding:.5em .8em;cursor:pointer}.tm-im-button:focus-visible,.tm-im input:focus-visible{outline:3px solid #c6ab78;outline-offset:3px}
.tm-im-notice{margin:0 0 .8rem;border:2px solid #71c39a;background:#174c36;color:#effff5;overflow-wrap:anywhere}.tm-im-notice-head{padding:16px 18px;background:#1e523b;border-bottom:1px solid #71c39a}.tm-im-notice-head strong{display:block;font-size:clamp(16px,2.5vw,22px);line-height:1.4;letter-spacing:.09em;font-weight:800}.tm-im-notice-head p{margin:7px 0 0;font-size:13px;line-height:1.6;color:inherit}.tm-im-notice .tm-im-bar{margin:0;padding:14px 18px;background:#123d2c;justify-content:flex-start;gap:12px}.tm-im-notice .tm-im-button{color:#effff5;background:#205b40;border:1px solid #a2e0ba;padding:10px 14px;font-weight:750}.tm-im-notice .tm-im-button:hover,.tm-im-notice .tm-im-button:focus-visible{background:#c4f3d4;color:#123d2c}.tm-im-notice .tm-im-caption{margin:0;opacity:1;color:inherit}@media print{.tm-im-notice{display:none!important}}
.tm-im-bar{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin:.5rem 0;flex-wrap:wrap;font-size:.75rem}.tm-im-caption{font-size:.85rem;opacity:.82;margin:.5rem 0}.tm-im-error{border:1px solid #b96d52;padding:.7rem;font-size:.9rem}.tm-im-stage{position:relative;isolation:isolate;overflow:hidden;width:100%;background:#18212b;user-select:none;--reveal:50%;aspect-ratio:var(--ratio, 16/9)}
.tm-im-stage img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:contain!important;object-position:center!important;margin:0!important;padding:0!important;border:0!important;max-width:none!important;max-height:none!important;pointer-events:none!important;display:block!important;border-radius:0!important;box-shadow:none!important}
.tm-im-before{clip-path:inset(0 calc(100% - var(--reveal)) 0 0)}.tm-im-after{clip-path:inset(0 0 0 var(--reveal))}.tm-im-stage.is-vertical .tm-im-before{clip-path:inset(0 0 calc(100% - var(--reveal)) 0)}.tm-im-stage.is-vertical .tm-im-after{clip-path:inset(var(--reveal) 0 0 0)}
.tm-im-divider{position:absolute;left:var(--reveal);top:0;bottom:0;width:2px;background:white;transform:translateX(-50%);pointer-events:none;box-shadow:0 0 4px #000}.tm-im-stage.is-vertical .tm-im-divider{top:var(--reveal);left:0;right:0;bottom:auto;height:2px;width:auto;transform:translateY(-50%)}
.tm-im-handle{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2px solid white;color:white;background:#18212be6;border-radius:50%;width:42px;height:42px;display:grid;place-items:center;font:18px sans-serif;box-shadow:0 1px 8px #0008}.tm-im-label{position:absolute;top:8px;background:#101820d9;color:#fff;padding:4px 8px;font:600 11px sans-serif;pointer-events:none}.tm-im-label.before{left:8px}.tm-im-label.after{right:8px}.is-vertical .tm-im-label.after{top:auto;bottom:8px;right:8px}.tm-im-hit{position:absolute;inset:0;z-index:3;touch-action:none;cursor:ew-resize}.is-vertical .tm-im-hit{cursor:ns-resize}.tm-im-range{width:100%;accent-color:#c6ab78;margin:.6rem 0;display:block}.tm-im-stage:not(.is-ready) .tm-im-divider,.tm-im-stage:not(.is-ready) .tm-im-hit,.tm-im-stage:not(.is-ready) .tm-im-label{display:none}
.tm-im-dialog{box-sizing:border-box;width:min(1100px,calc(100% - 24px));max-width:none;max-height:calc(100% - 24px);overflow:auto;background:var(--panel,#202d39);color:var(--fg,#f3f4f1);border:1px solid var(--gold,#c6ab78);padding:16px;margin:auto;z-index:1000}.tm-im-dialog::backdrop{background:rgba(0,0,0,var(--tm-im-dim,.82))}.tm-im-dialog .tm-im{margin:0}.tm-im-dialog .tm-im-stage{max-width:100%;width:min(100%,calc(60dvh * var(--ratio, 1.7778)));margin:auto}.tm-im-dialog .tm-im-bar{margin:0 0 12px}.tm-im-dialog:fullscreen{width:100%;max-height:100%;height:100%;margin:0}.tm-im-print{display:none}
@media print{.tm-im-stage,.tm-im-range,.tm-im-bar,.tm-im-dialog,.tm-im-content>p.tm-im-caption{display:none!important}.tm-im .tm-im-content[hidden]{display:block!important}.tm-im-print{display:flex;gap:12px;break-inside:avoid}.tm-im-print>div{flex:1;min-width:0}.tm-im-print img{max-width:100%;height:auto}.tm-im-caption{color:#000}}
.tm-im-frame-dialog{position:static;inset:auto;box-sizing:border-box;margin:0;padding:0;border:0;width:100%;max-width:100%;max-height:none;background:transparent;color:inherit;overflow:hidden}.tm-im-frame{display:block;width:100%;border:0;background:transparent}.tm-im-frame-bar{display:none}.tm-im-frame-dialog.is-expanded{position:fixed;inset:0;margin:auto;width:min(1200px,calc(100vw - 24px));height:min(850px,calc(100dvh - 24px));max-height:calc(100dvh - 12px);max-width:calc(100vw - 12px);resize:both;border:1px solid var(--gold,#c6ab78);background:#101820;color:#e6eaeb;box-shadow:0 12px 36px #000b}.tm-im-frame-dialog.is-expanded::backdrop{background:rgba(0,0,0,var(--tm-im-dim,.72))}.tm-im-frame-dialog.is-expanded .tm-im-frame-bar{display:flex;gap:8px;align-items:center;padding:8px;border-bottom:1px solid #c6ab78;cursor:grab;touch-action:none}.tm-im-frame-bar span{flex:1}.tm-im-frame-dialog.is-expanded .tm-im-frame{height:calc(100% - 48px)!important}.tm-im-frame-dialog:fullscreen{width:100%;height:100%;max-width:none;max-height:none}.tm-im-frame-dialog:not([open]){display:none}@media print{.tm-im-frame-dialog{display:none!important}}
`;
  function style(){if(!document.getElementById('tm-im-style')){const s=make('style');s.id='tm-im-style';s.textContent=css;document.head.append(s);}}
  function relativeResource(input){
    if(typeof input!=='string'||!input.trim()||input!==input.trim()||/[\\\u0000-\u001f?#]/.test(input)||/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(input))throw Error('Expected a relative media resource');
    let decoded;try{decoded=decodeURIComponent(input);}catch{throw Error('Invalid resource encoding');}
    if(/[\\\u0000-\u001f?#]/.test(decoded)||/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(decoded)||decoded.split('/').includes('..'))throw Error('Resource escapes publication root');
    return input;
  }
  function register(type, factory, {assetKeys=[],staticAssets=null}={}){if(typeof type!=='string'||!type||typeof factory!=='function'||registry.has(type)||!Array.isArray(assetKeys)||assetKeys.some(key=>typeof key!=='string')||(staticAssets!==null&&typeof staticAssets!=='function'))throw Error('Invalid or duplicate media registration');registry.set(type,{factory,assetKeys:[...assetKeys],staticAssets});}
  function assetKeys(type){return [...(registry.get(type)?.assetKeys||[])];}
  function staticAssets(record){const normalized=normalize(record);return (registry.get(normalized.type)?.staticAssets?.(normalized)||[]).map(item=>({...item,path:relativeResource(item.path)}));}
  function normalize(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Media record must be an object');
    if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(raw.id||''))throw Error('Missing or invalid media ID');
    const placement=raw.placement||'top', presentation=raw.presentation||'inline-expand';
    if(!['top','end'].includes(placement)&&!/^after-heading:[1-9]\d*$/.test(placement))throw Error('Invalid media placement');
    if(!['inline','modal','inline-expand'].includes(presentation))throw Error('Invalid media presentation');
    if(typeof raw.type!=='string'||!raw.type)throw Error('Missing media type');
    for(const key of ['assets','options'])if(raw[key]!==undefined&&(!raw[key]||typeof raw[key]!=='object'||Array.isArray(raw[key])))throw Error('Invalid media '+key);
    return {...raw,placement,presentation,assets:raw.assets||{},options:raw.options||{}};
  }
  function closeModal(){if(active){const session=active;session.dialog.close();session.restore();}}
  function present(host, content, opener, record){
    if(active)return;
    const dialog=make('dialog','tm-im-dialog');dialog.setAttribute('aria-label',record.caption||record.alt||'Expanded interactive media');
    const dim=record.options.modalOpacity;if(typeof dim==='number'&&Number.isFinite(dim))dialog.style.setProperty('--tm-im-dim',String(Math.min(1,Math.max(0,dim))));
    const bar=make('div','tm-im-bar');bar.append(make('span','',record.caption||record.type.toUpperCase()));
    const actions=make('div','tm-im-bar');
    if(typeof dialog.requestFullscreen==='function'&&document.fullscreenEnabled)actions.append(button('FULLSCREEN',()=>{const p=document.fullscreenElement===dialog?document.exitFullscreen():dialog.requestFullscreen();p.catch(e=>console.warn('Media fullscreen:',e));}));
    const close=button('CLOSE ×',closeModal);actions.append(close);bar.append(actions);
    const marker=document.createComment('interactive-media-home');content.before(marker);
    const scrollX=global.scrollX,scrollY=global.scrollY, oldOverflow=document.documentElement.style.overflow;
    dialog.append(bar,content);document.body.append(dialog);
    const session={dialog,host};active=session;
    const restore=()=>{if(active!==session)return;active=null;if(document.fullscreenElement===dialog)document.exitFullscreen().catch(()=>{});content.hidden=record.presentation==='modal';if(marker.isConnected)marker.replaceWith(content);else content.remove();dialog.remove();document.documentElement.style.overflow=oldOverflow;if(opener.isConnected){opener.focus({preventScroll:true});global.scrollTo({left:scrollX,top:scrollY,behavior:'instant'});}};
    session.restore=restore;
    dialog.addEventListener('close',restore,{once:true});dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal();});dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal();}});
    try{dialog.showModal();document.documentElement.style.overflow='hidden';close.focus();}catch(e){restore();throw e;}
  }
  // Child API; no access to parent DOM, storage, credentials or arbitrary RPC.
  function childBridge(){
    'use strict';
    if(window.MeasureFrame)return;
    let port=null, config=null, initialized=false;
    const listeners=new Set(), initListeners=new Set();
    const send=(type,payload)=>{if(port)port.postMessage({protocol:'phi.media.v1',type,payload});};
    window.MeasureFrame=Object.freeze({
      version:1,
      onInit(fn){if(typeof fn!=='function')return;if(initialized)fn(config);else initListeners.add(fn);},
      onMessage(fn){if(typeof fn==='function')listeners.add(fn);return ()=>listeners.delete(fn);},
      emit(type,payload){if(typeof type==='string'&&/^[a-z][a-z0-9.-]{0,63}$/.test(type))send(type,payload);},
      resize(height){if(Number.isFinite(height))send('resize',{height});}
    });
    window.addEventListener('message',function connect(e){
      if(e.source!==window.parent||e.data?.protocol!=='phi.media.v1'||e.data.type!=='connect'||e.ports.length!==1||initialized)return;
      port=e.ports[0];config=e.data.config;initialized=true;
      port.onmessage=msg=>{const m=msg.data;if(m?.protocol!=='phi.media.v1'||typeof m.type!=='string')return;for(const fn of listeners){try{fn(m.type,m.payload);}catch(error){console.error('Instrument message handler:',error);}}};
      window.removeEventListener('message',connect);
      for(const fn of initListeners){try{fn(config);}catch(error){console.error('Instrument initialization:',error);}}initListeners.clear();send('ready',null);
    });
  }
  const frameMeta=new WeakMap();
  const MAX_DOCUMENT=2*1024*1024;
  const frameType=/^[a-z][a-z0-9.-]{0,63}$/;
  function htmlSource(record){
    const doc=record.options.document;
    if(typeof doc!=='string'||!doc.trim()||new TextEncoder().encode(doc).length>MAX_DOCUMENT)throw Error('Import a nonempty HTML document, up to 2 MiB.');
    return doc;
  }
  function comparisonTemplate(){return "\u003c!doctype html>\u003chtml lang=\"en\">\u003chead>\u003cmeta charset=\"utf-8\">\u003cmeta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\u003ctitle>Image comparison\u003c/title>\u003cstyle>html,body{margin:0;background:transparent;color:#e6eaeb;font:14px system-ui}body{padding:4px;box-sizing:border-box}\n.tm-im{margin:1.5rem 0;color:inherit;min-width:0;box-sizing:border-box;font:inherit}.article-shell>.tm-im{max-width:var(--article-width);margin-inline:auto}.tm-im [hidden],.tm-im-dialog [hidden]{display:none!important}\n.tm-im-button{font:inherit;font-size:.75rem;letter-spacing:.08em;color:inherit;background:transparent;border:1px solid currentColor;padding:.5em .8em;cursor:pointer}.tm-im-button:focus-visible,.tm-im input:focus-visible{outline:3px solid #c6ab78;outline-offset:3px}\n.tm-im-bar{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin:.5rem 0;flex-wrap:wrap;font-size:.75rem}.tm-im-caption{font-size:.85rem;opacity:.82;margin:.5rem 0}.tm-im-error{border:1px solid #b96d52;padding:.7rem;font-size:.9rem}.tm-im-stage{position:relative;isolation:isolate;overflow:hidden;width:100%;background:#18212b;user-select:none;--reveal:50%;aspect-ratio:var(--ratio, 16/9)}\n.tm-im-stage img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:contain!important;object-position:center!important;margin:0!important;padding:0!important;border:0!important;max-width:none!important;max-height:none!important;pointer-events:none!important;display:block!important;border-radius:0!important;box-shadow:none!important}\n.tm-im-before{clip-path:inset(0 calc(100% - var(--reveal)) 0 0)}.tm-im-after{clip-path:inset(0 0 0 var(--reveal))}.tm-im-stage.is-vertical .tm-im-before{clip-path:inset(0 0 calc(100% - var(--reveal)) 0)}.tm-im-stage.is-vertical .tm-im-after{clip-path:inset(var(--reveal) 0 0 0)}\n.tm-im-divider{position:absolute;left:var(--reveal);top:0;bottom:0;width:2px;background:white;transform:translateX(-50%);pointer-events:none;box-shadow:0 0 4px #000}.tm-im-stage.is-vertical .tm-im-divider{top:var(--reveal);left:0;right:0;bottom:auto;height:2px;width:auto;transform:translateY(-50%)}\n.tm-im-handle{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2px solid white;color:white;background:#18212be6;border-radius:50%;width:42px;height:42px;display:grid;place-items:center;font:18px sans-serif;box-shadow:0 1px 8px #0008}.tm-im-label{position:absolute;top:8px;background:#101820d9;color:#fff;padding:4px 8px;font:600 11px sans-serif;pointer-events:none}.tm-im-label.before{left:8px}.tm-im-label.after{right:8px}.is-vertical .tm-im-label.after{top:auto;bottom:8px;right:8px}.tm-im-hit{position:absolute;inset:0;z-index:3;touch-action:none;cursor:ew-resize}.is-vertical .tm-im-hit{cursor:ns-resize}.tm-im-range{width:100%;accent-color:#c6ab78;margin:.6rem 0;display:block}.tm-im-stage:not(.is-ready) .tm-im-divider,.tm-im-stage:not(.is-ready) .tm-im-hit,.tm-im-stage:not(.is-ready) .tm-im-label{display:none}\n.tm-im-dialog{box-sizing:border-box;width:min(1100px,calc(100% - 24px));max-width:none;max-height:calc(100% - 24px);overflow:auto;background:var(--panel,#202d39);color:var(--fg,#f3f4f1);border:1px solid var(--gold,#c6ab78);padding:16px;margin:auto;z-index:1000}.tm-im-dialog::backdrop{background:rgba(0,0,0,var(--tm-im-dim,.82))}.tm-im-dialog .tm-im{margin:0}.tm-im-dialog .tm-im-stage{max-width:100%;width:min(100%,calc(60dvh * var(--ratio, 1.7778)));margin:auto}.tm-im-dialog .tm-im-bar{margin:0 0 12px}.tm-im-dialog:fullscreen{width:100%;max-height:100%;height:100%;margin:0}.tm-im-print{display:none}\n@media print{.tm-im-stage,.tm-im-range,.tm-im-bar,.tm-im-dialog,.tm-im-content>p.tm-im-caption{display:none!important}.tm-im .tm-im-content[hidden]{display:block!important}.tm-im-print{display:flex;gap:12px;break-inside:avoid}.tm-im-print>div{flex:1;min-width:0}.tm-im-print img{max-width:100%;height:auto}.tm-im-caption{color:#000}}\n.tm-im-frame-dialog{position:static;inset:auto;box-sizing:border-box;margin:0;padding:0;border:0;width:100%;max-width:100%;max-height:none;background:transparent;color:inherit;overflow:hidden}.tm-im-frame{display:block;width:100%;border:0;background:transparent}.tm-im-frame-bar{display:none}.tm-im-frame-dialog.is-expanded{position:fixed;inset:0;margin:auto;width:min(1200px,calc(100vw - 24px));height:min(850px,calc(100dvh - 24px));max-height:calc(100dvh - 12px);max-width:calc(100vw - 12px);resize:both;border:1px solid var(--gold,#c6ab78);background:#101820;color:#e6eaeb;box-shadow:0 12px 36px #000b}.tm-im-frame-dialog.is-expanded::backdrop{background:rgba(0,0,0,var(--tm-im-dim,.72))}.tm-im-frame-dialog.is-expanded .tm-im-frame-bar{display:flex;gap:8px;align-items:center;padding:8px;border-bottom:1px solid #c6ab78;cursor:grab;touch-action:none}.tm-im-frame-bar span{flex:1}.tm-im-frame-dialog.is-expanded .tm-im-frame{height:calc(100% - 48px)!important}.tm-im-frame-dialog:fullscreen{width:100%;height:100%;max-width:none;max-height:none}.tm-im-frame-dialog:not([open]){display:none}@media print{.tm-im-frame-dialog{display:none!important}}\n.tm-im-print{display:none}\u003c/style>\u003c/head>\u003cbody>\u003cmain id=\"instrument\">\u003c/main>\u003cscript>\n(function comparisonInstrument(){\n    const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};\n    const root=document.getElementById('instrument');\n    let range=null;\n    function initialize(config){\n      try{\n        const record=config.record||config.data?.record;if(!record)throw Error(\"Supply comparison record through the frame configuration.\");\n        const view=comparison(record,p=>p);\n        root.replaceChildren(view);\n        range=view.querySelector('input[type=range]');\n        range.addEventListener('input',()=>window.MeasureFrame?.emit('state',{position:Number(range.value)}));\n        // Pointer movement changes the range programmatically in the original comparison.\n        view.addEventListener('pointerup',()=>window.MeasureFrame?.emit('state',{position:Number(range.value)}));\n        if(typeof ResizeObserver==='function')new ResizeObserver(()=>window.MeasureFrame?.resize(root.scrollHeight+12)).observe(root);\n      }catch(error){root.textContent=error.message;window.MeasureFrame?.emit('error',{message:error.message});}\n    }\n    function command(type,payload){\n      if(!range)return;\n      if(type==='get-state')window.MeasureFrame.emit('state',{position:Number(range.value)});\n      if(type==='set-state'&&Number.isFinite(payload?.position)){range.value=String(Math.min(100,Math.max(0,payload.position)));range.dispatchEvent(new Event('input'));}\n    }\n    function relativeResource(p){if(typeof p!=='string'||!p)throw Error('Missing comparison asset');return p;}\n  function comparison(record, resolve){\n    const opts=record.options, assets=record.assets;\n    const before=resolve(relativeResource(assets.before)),after=resolve(relativeResource(assets.after));\n    if(!before||!after)throw Error('Both comparison images are required');\n    const axis=opts.orientation||'horizontal';if(!['horizontal','vertical'].includes(axis))throw Error('Invalid comparison orientation');\n    let ratio=null;if(opts.aspectRatio!==undefined){const r=String(opts.aspectRatio).match(/^(\\d+(?:\\.\\d+)?)(?:\\s*[:/]\\s*(\\d+(?:\\.\\d+)?))?$/);if(!r||!(Number(r[1])>0)||!(Number(r[2]||1)>0))throw Error('Invalid aspect ratio');ratio=Number(r[1])/Number(r[2]||1);}\n    const content=make('div','tm-im-content'), stage=make('div','tm-im-stage'+(axis==='vertical'?' is-vertical':''));\n    if(ratio)stage.style.setProperty('--ratio',String(ratio));\n    const labelA=String(opts.beforeLabel||'BEFORE'),labelB=String(opts.afterLabel||'AFTER');\n    const status=make('p','tm-im-caption','Loading comparison…');status.setAttribute('role','status');\n    const a=make('img','tm-im-before'),b=make('img','tm-im-after');a.alt=record.alt?`${record.alt} — ${labelA}`:labelA;b.alt=record.alt?`${record.alt} — ${labelB}`:labelB;\n    const divider=make('div','tm-im-divider');divider.append(make('span','tm-im-handle',axis==='vertical'?'↕':'↔'));\n    const hit=make('div','tm-im-hit');hit.setAttribute('aria-hidden','true');\n    const range=make('input','tm-im-range');range.type='range';range.min='0';range.max='100';range.step='1';range.disabled=true;range.setAttribute('aria-label',`Reveal ${labelA} versus ${labelB}`);\n    const set=v=>{const n=Math.min(100,Math.max(0,Number(v)));stage.style.setProperty('--reveal',`${n}%`);range.value=String(n);range.setAttribute('aria-valuetext',`${Math.round(n)}% ${labelA}`);};\n    set(typeof opts.initialPosition==='number'&&Number.isFinite(opts.initialPosition)?opts.initialPosition:50);\n    range.addEventListener('input',()=>set(range.value));range.addEventListener('keydown',e=>{if(e.key==='Home'||e.key==='End'){e.preventDefault();set(e.key==='Home'?0:100);}});\n    let pointer=null;const move=e=>{const r=stage.getBoundingClientRect();set(100*(axis==='vertical'?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width));};\n    hit.addEventListener('pointerdown',e=>{if(pointer!==null||!e.isPrimary||e.button!==0)return;e.preventDefault();pointer=e.pointerId;hit.setPointerCapture(pointer);move(e);});\n    hit.addEventListener('pointermove',e=>{if(pointer===e.pointerId)move(e);});\n    for(const event of ['pointerup','pointercancel','lostpointercapture'])hit.addEventListener(event,e=>{if(pointer===e.pointerId){if(event==='pointerup')move(e);pointer=null;}});\n    stage.append(b,a,divider,make('span','tm-im-label before',labelA),make('span','tm-im-label after',labelB),hit);content.append(stage,range,status);\n    let failed=false;const fail=message=>{if(failed)return;failed=true;stage.classList.remove('is-ready');stage.hidden=true;range.hidden=true;range.disabled=true;status.className='tm-im-error';status.textContent=message;};\n    const ready=()=>{if(failed||!a.complete||!b.complete||!a.naturalWidth||!b.naturalWidth)return;const ra=a.naturalWidth/a.naturalHeight,rb=b.naturalWidth/b.naturalHeight;if(Math.abs(ra-rb)>Math.max(ra,rb)*.002){fail('Comparison unavailable: image aspect ratios differ. Supply aligned assets.');return;}if(ratio&&Math.abs(ra-ratio)>ra*.002){fail('Comparison unavailable: declared aspect ratio differs from images.');return;}stage.style.setProperty('--ratio',String(ra));stage.classList.add('is-ready');range.disabled=false;status.textContent='Drag the divider or use the keyboard slider.';};\n    for(const img of [a,b]){img.addEventListener('load',ready);img.addEventListener('error',()=>fail('Comparison unavailable: an image could not be loaded.'));}\n    a.src=before;b.src=after;ready();\n    const print=make('div','tm-im-print');for(const [url,label] of [[before,labelA],[after,labelB]]){const item=make('div');item.append(make('div','',label));const img=make('img');img.alt=label;img.src=url;item.append(img);print.append(item);}content.append(print);\n    return content;\n  }\n    if(window.MeasureFrame){window.MeasureFrame.onInit(initialize);window.MeasureFrame.onMessage(command);}\n    else {const q=new URLSearchParams(location.search),before=q.get('before'),after=q.get('after');if(before&&after)initialize({record:{assets:{before,after},options:{orientation:q.get('orientation')||'horizontal'},alt:'Image comparison'}});else root.textContent='Image comparison template — supply images and configuration through MeasureFrame v1, or use ?before=…&after=….';}\n  }\n)();\u003c/script>\u003c/body>\u003c/html>\n";}
  function comparisonFrame(record,resolve){
    const assets={};
    for(const key of ['before','after']){
      const path=resolve(relativeResource(record.assets[key]));
      if(typeof path!=='string'||!path)throw Error('Missing comparison asset: '+key);
      const url=new URL(path,document.baseURI);
      if(!['http:','https:','data:','blob:','file:'].includes(url.protocol))throw Error('Unsupported comparison asset URL');
      assets[key]=url.href;
    }
    return frameContent(record,comparisonTemplate(),{record:{...record,assets}},Object.values(assets),true);
  }
  function remoteUrl(input){
    if(typeof input!=='string'||input!==input.trim()||/[\\\s\u0000-\u001f]/.test(input))throw Error('Enter an HTTPS instrument URL.');
    let u;try{u=new URL(input);}catch{throw Error('Invalid instrument URL.');}
    if(u.origin!=='https://api.philabsresearch.io'||u.username||u.password||u.pathname==='/')throw Error('Use an application path on https://api.philabsresearch.io.');
    return u.href;
  }
  function frameContent(record,source,config,images=[],comparison=false,remote=null){
    const content=make('div','tm-im-content tm-im-frame-content');
    const dialog=make('dialog','tm-im-frame-dialog');
    dialog.setAttribute('aria-label',record.caption||record.alt||'Interactive document');
    const bar=make('div','tm-im-frame-bar');bar.append(make('span','',record.caption||record.alt||'INTERACTIVE MEDIA'));
    const full=button('FULLSCREEN',()=>{if(document.fullscreenElement===dialog)document.exitFullscreen().catch(()=>{});else dialog.requestFullscreen?.().catch(()=>{});});
    if(!document.fullscreenEnabled)full.hidden=true;
    bar.append(full,button('CLOSE ×',closeModal));
    const frame=make('iframe','tm-im-frame');frame.title=record.alt||record.caption||'Interactive HTML document';
    frame.setAttribute('sandbox',remote?'allow-scripts allow-same-origin allow-downloads':'allow-scripts allow-downloads allow-popups');frame.referrerPolicy='no-referrer';
    if(remote){frame.allowFullscreen=true;frame.setAttribute('allow','fullscreen');}
    const height=Math.min(1600,Math.max(150,Number(record.options.height)||640));frame.style.height=height+'px';
    // Only the comparison may load its explicit public images. Imported HTML is self-contained.
    const allowed=new Set(['data:','blob:']);
    for(const src of images){const u=new URL(src);if(['http:','https:'].includes(u.protocol))allowed.add(u.origin);else if(u.protocol==='file:')allowed.add('file:');}
    const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src "+[...allowed].join(' ')+"; font-src data:; media-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-src 'none'";
    if(remote){frame.src=remote;frame.loading='lazy';}
    else frame.srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><script>('+childBridge.toString()+')();<'+ '/script>'+source;
    let channel=null,ready=false;const pending=[];
    const send=(type,payload)=>{
      if(remote)return;
      if(!frameType.test(type))throw Error('Invalid frame message type');
      const wire={protocol:'phi.media.v1',type,payload};
      if(ready&&channel)channel.port1.postMessage(wire);else if(pending.length<32)pending.push(wire);
    };
    if(!remote)frame.addEventListener('load',()=>{
      if(!frame.isConnected)return;
      channel?.port1.close();ready=false;channel=new MessageChannel();
      channel.port1.onmessage=e=>{
        const m=e.data;if(m?.protocol!=='phi.media.v1'||typeof m.type!=='string'||!frameType.test(m.type))return;
        if(m.type==='ready'){ready=true;for(const wire of pending.splice(0))channel.port1.postMessage(wire);}
        if(m.type==='resize'&&Number.isFinite(m.payload?.height))frame.style.height=Math.min(1600,Math.max(150,Math.ceil(m.payload.height)))+'px';
        content.dispatchEvent(new CustomEvent('tm-im-message',{bubbles:true,detail:{id:record.id,type:m.type,payload:m.payload}}));
      };
      frame.contentWindow.postMessage({protocol:'phi.media.v1',type:'connect',config},'*',[channel.port2]);
    });
    dialog.append(bar,frame);content.append(dialog);
    if(record.presentation!=='modal')dialog.setAttribute('open','');
    if(comparison){const print=make('div','tm-im-print');for(const [url,label] of [[images[0],record.options.beforeLabel||'BEFORE'],[images[1],record.options.afterLabel||'AFTER']]){const item=make('div');item.append(make('div','',String(label)));const img=make('img');img.alt=String(label);img.src=url;item.append(img);print.append(item);}content.append(print);}
    frameMeta.set(content,{dialog,frame,bar,send,dispose:()=>{channel?.port1.close();pending.length=0;}});
    // Drag only the title strip; controls and the iframe remain interactive.
    let drag=null;
    bar.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||!dialog.classList.contains('is-expanded'))return;const r=dialog.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};bar.setPointerCapture(e.pointerId);dialog.style.margin='0';dialog.style.left=r.left+'px';dialog.style.top=r.top+'px';});
    bar.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const r=dialog.getBoundingClientRect();dialog.style.left=Math.max(0,Math.min(innerWidth-r.width,e.clientX-drag.x))+'px';dialog.style.top=Math.max(0,Math.min(innerHeight-r.height,e.clientY-drag.y))+'px';});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])bar.addEventListener(type,()=>{drag=null;});
    return content;
  }
  function presentFrame(host,content,opener,record){
    if(active)return;
    const {dialog,send}=frameMeta.get(content);
    const oldOverflow=document.documentElement.style.overflow,scrollX=global.scrollX,scrollY=global.scrollY;
    dialog.removeAttribute('open');dialog.classList.add('is-expanded');
    const dim=record.options.modalOpacity;if(Number.isFinite(dim))dialog.style.setProperty('--tm-im-dim',String(Math.min(1,Math.max(0,dim))));
    const session={dialog,host};active=session;
    const restore=()=>{
      if(active!==session)return;active=null;
      dialog.removeEventListener('close',closed);dialog.removeEventListener('cancel',cancel);
      if(document.fullscreenElement===dialog)document.exitFullscreen().catch(()=>{});
      dialog.classList.remove('is-expanded');for(const prop of ['width','height','top','left','margin'])dialog.style.removeProperty(prop);
      content.hidden=record.presentation==='modal';if(!content.hidden)dialog.setAttribute('open','');
      document.documentElement.style.overflow=oldOverflow;send('presentation',{mode:'inline'});
      if(opener.isConnected){opener.focus({preventScroll:true});global.scrollTo({left:scrollX,top:scrollY,behavior:'instant'});}
    };
    const closed=()=>{if(!dialog.open)restore();},cancel=e=>{e.preventDefault();closeModal();};session.restore=restore;
    dialog.addEventListener('close',closed);dialog.addEventListener('cancel',cancel);
    try{dialog.showModal();document.documentElement.style.overflow='hidden';send('presentation',{mode:'modal'});}catch(e){restore();throw e;}
  }
  function sendFrame(article,id,type,payload){
    const host=(mounted.get(article)||[]).find(h=>h.dataset.mediaId===id);
    const content=host?.querySelector('.tm-im-frame-content');const meta=content&&frameMeta.get(content);
    if(!meta)return false;meta.send(type,payload);return true;
  }
  register('remote-instrument',record=>{
    const url=remoteUrl(record.options.url);
    if(document.getElementById('tm-im-records')?.dataset.preview==='true'){
      const content=make('div','tm-im-content');content.append(make('p','tm-im-caption','Hosted instrument — opens on the public article. The editor preview is isolated.'));
      const a=make('a','tm-im-button','OPEN HOSTED INSTRUMENT ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.dataset.remoteInstrument='true';content.append(a);return content;
    }
    return frameContent(record,null,null,[],false,url);
  });
  register('html-document',(record)=>frameContent(record,htmlSource(record),{data:record.options.data??null}));
  register('image-comparison',comparisonFrame,{assetKeys:['before','after'],staticAssets:record=>[
    {path:record.assets.before,label:String(record.options.beforeLabel||'BEFORE'),alt:record.alt||''},
    {path:record.assets.after,label:String(record.options.afterLabel||'AFTER'),alt:record.alt||''}
  ]});
  function mount(article, records, resolve=relativeResource){
    if(!article)return;style();if(mounted.has(article))unmount(article);
    if(!records)return;const hosts=[], ids=new Set(), tails=new Map();mounted.set(article,hosts);
    const list=Array.isArray(records)?records:[null];
    const body=article.querySelector('.article-body');
    const place=(host,key)=>{let anchor=tails.get(key);if(!anchor&&key==='top')anchor=article.querySelector('.article-head,.article-header,.byline');if(!anchor&&key.startsWith('after-heading:'))anchor=body?.querySelectorAll('h2,h3,h4')[Number(key.split(':')[1])-1];if(anchor){anchor.after(host);}else if(key==='end'&&body){body.append(host);}else if(key==='top'){article.prepend(host);}else{throw Error('Media placement target not found');}tails.set(key,host);};
    for(const raw of list){const host=make('figure','tm-im');host.dataset.tmInteractive='true';hosts.push(host);let key='top';try{const record=normalize(raw);key=record.placement;if(ids.has(record.id))throw Error('Duplicate media ID: '+record.id);ids.add(record.id);host.dataset.mediaId=record.id;const entry=registry.get(record.type);if(!entry)throw Error('Unsupported media type: '+record.type);const content=entry.factory(record,resolve);if(!(content instanceof Element))throw Error('Invalid component result');const modalOnly=record.presentation==='modal';const bar=make('div','tm-im-bar');if((record.presentation!=='inline'&&record.options.expandable!==false)||modalOnly){const expand=button(record.options.launchLabel||(modalOnly?'OPEN INTERACTIVE MODULE ↗':'EXPAND INTERACTIVE MODULE ↗'),()=>{if(active)return;content.hidden=false;try{if(frameMeta.has(content))presentFrame(host,content,expand,record);else present(host,content,expand,record);}catch(e){content.hidden=modalOnly;console.error('Media expansion failed:',e);const status=make('p','tm-im-error','Expanded presentation unavailable: '+e.message);host.append(status);}});bar.append(expand);if(modalOnly&&typeof record.options.launchHref==='string'){for(const link of article.querySelectorAll('a[href]')){if(link.getAttribute('href')!==record.options.launchHref)continue;link.classList.add('tm-im-button');link.setAttribute('aria-haspopup','dialog');link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||active)return;e.preventDefault();expand.click();});}}}const hasLauncher=bar.childElementCount>0;const notice=make('div','tm-im-notice');const heading=make('div','tm-im-notice-head');heading.append(make('strong','','INTERACTIVE ARTICLE'),make('p','',hasLauncher?'Press the button to open the interactive module.':'Use the interactive module below.'));notice.append(heading);if(hasLauncher){notice.append(bar);}if(record.caption){const caption=make('figcaption','tm-im-caption',record.caption);if(hasLauncher)bar.append(caption);else host.append(caption);}host.prepend(notice);content.hidden=modalOnly;host.append(content);place(host,key);}catch(e){host.replaceChildren(make('p','tm-im-error','Interactive media unavailable: '+e.message));try{place(host,key);}catch{place(host,'top');}}}
  }
  function unmount(article){if(!article)return;if(active&&article.contains(active.host))closeModal();for(const host of mounted.get(article)||[]){const c=host.querySelector('.tm-im-frame-content');if(c)frameMeta.get(c)?.dispose();host.remove();}mounted.delete(article);}
  function boot(){const data=document.getElementById('tm-im-records');if(!data)return;const article=document.querySelector('article.entry,article.article-shell');try{mount(article,JSON.parse(data.textContent),data.dataset.preview==='true'?p=>{const map=JSON.parse(document.getElementById('tm-im-asset-map')?.textContent||'{}');return map[p]||p;}:relativeResource);}catch(e){console.error('Interactive media:',e);mount(article,[null]);}}
  global.MeasureInteractiveMedia={register,assetKeys,staticAssets,mount,unmount,closeModal,relativeResource,remoteUrl,send:sendFrame,comparisonTemplate,source:()=>`(${installInteractiveMedia.toString()})(window);`};
  global.addEventListener('beforeprint',closeModal);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);
