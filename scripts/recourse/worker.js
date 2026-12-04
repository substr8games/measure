/* UNASSIGNED / Public Recourse. SMTP2GO transport. */
const ORIGIN='https://philabsresearch.io', enc=new TextEncoder();
const emailOK=s=>typeof s==='string'&&s.length<=254&&/^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/.test(s);
const enabled=e=>e.RECOURSE_ENABLED==='1'&&e.DB&&e.SMTP2GO_API_KEY&&e.RECOURSE_SECRET&&emailOK(e.RECOURSE_FROM);
const reply=(b,status=200)=>Response.json(b,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function hash(e,v){const k=await crypto.subtle.importKey('raw',enc.encode(e.RECOURSE_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(JSON.stringify(v)))),n=>n.toString(16).padStart(2,'0')).join('');}
async function directory(){const r=await fetch(ORIGIN+'/recourse-directory.json',{cf:{cacheTtl:60}});if(!r.ok)throw Error();const d=await r.json();if(d.schema!=='phi-labs.recourse-directory.v1'||!(Date.now()<Date.parse(d.expires)))throw Error();return d;}
function available(d){const now=Date.now(),day=new Date(now).toISOString().slice(0,10);return d.members.filter(m=>emailOK(m.email)&&/@(?:[a-z0-9-]+\.)*(?:house|senate)\.gov$/i.test(m.email)&&/^https:\/\/(?:[a-z0-9-]+\.)*(?:house|senate)\.gov(?:[/:?#]|$)/i.test(m.emailSource||'')&&m.start<=day&&m.end>day&&now<Date.parse(m.emailExpires));}
async function mail(e,to,subject,text,replyTo){const body={sender:e.RECOURSE_FROM,to:[to],subject,text_body:text};if(replyTo)body.custom_headers=[{header:'Reply-To',value:replyTo}];const r=await fetch('https://api.smtp2go.com/v3/email/send',{method:'POST',headers:{'Content-Type':'application/json','X-Smtp2go-Api-Key':e.SMTP2GO_API_KEY},body:JSON.stringify(body)});const d=await r.json();if(!r.ok||d.data?.succeeded!==1||d.data?.failed!==0)throw Error('Mail rejected');}
async function cleanup(e,now){await e.DB.batch([e.DB.prepare('DELETE FROM challenges WHERE expires<=?').bind(now),e.DB.prepare('DELETE FROM limits WHERE expires<=?').bind(now)]);}
async function quota(e,key,window,max,now){const bucket=Math.floor(now/window),expires=(bucket+1)*window;return Boolean(await e.DB.prepare('INSERT INTO limits(k,bucket,n,expires) VALUES(?,?,1,?) ON CONFLICT(k,bucket) DO UPDATE SET n=n+1 WHERE n<? RETURNING n').bind(key,bucket,expires,max).first());}
async function globalQuota(e,now){const day=86400000,month=new Date(now).toISOString().slice(0,7);return await quota(e,'mail-day',day,180,now)&&await quota(e,'mail-month:'+month,31*day,900,now);}
async function read(request){const reader=request.body?.getReader();if(!reader)throw Error();let total=0,chunks=[];while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>24000){await reader.cancel();throw Error();}chunks.push(value);}const bytes=new Uint8Array(total);let pos=0;for(const c of chunks){bytes.set(c,pos);pos+=c.length;}return JSON.parse(new TextDecoder().decode(bytes));}
export default {async fetch(request,e){
 const path=new URL(request.url).pathname;
 if(path==='/api/recourse/status'&&request.method==='GET'){if(!enabled(e))return reply({enabled:false,offices:[]});try{const ids=available(await directory()).map(m=>m.id);return reply({enabled:ids.length>0,offices:ids});}catch{return reply({enabled:false,offices:[]});}}
 if(!enabled(e))return reply({error:'Direct email is not enabled.'},503);
 if(request.method!=='POST'||request.headers.get('Origin')!==ORIGIN||!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||'')||!['/api/recourse/verify','/api/recourse/send'].includes(path))return reply({error:'Invalid request.'},403);
 let p,office,digest;try{p=await read(request);if(!p||!emailOK(p.email)||typeof p.office!=='string'||typeof p.zip!=='string'||!/^\d{5}$/.test(p.zip)||typeof p.subject!=='string'||!p.subject.trim()||p.subject.length>200||/[\r\n]/.test(p.subject)||typeof p.message!=='string'||!p.message.trim()||p.message.length>8000)throw Error();const d=await directory(),keys=(Object.hasOwn(d.zip,p.zip)?d.zip[p.zip]:'').split(',').filter(Boolean);office=available(d).find(m=>m.id===p.office&&(m.type==='sen'?keys.some(k=>k.slice(0,2)===m.state):keys.includes(m.state+'-'+m.district)));if(!office)throw Error();digest=await hash(e,[p.email,p.office,p.zip,p.subject,p.message,office.email]);}catch{return reply({error:'Invalid draft or unavailable office.'},400);}
 const now=Date.now();
 try{await cleanup(e,now);const ip=await hash(e,['ip',request.headers.get('CF-Connecting-IP')||'unknown']),user=await hash(e,['user',p.email.toLowerCase()]);
 if(path.endsWith('/verify')){
 if(!await quota(e,'v-ip:'+ip,3600000,5,now)||!await quota(e,'v-user:'+user,3600000,3,now)||!await globalQuota(e,now))return reply({error:'Verification limit reached.'},429);
 const challenge=crypto.randomUUID(),code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0'),proof=await hash(e,[challenge,digest,code]);
 await e.DB.prepare('INSERT INTO challenges(id,proof,digest,expires) VALUES(?,?,?,?)').bind(challenge,proof,digest,now+600000).run();
 try{await mail(e,p.email,'Phi Labs correspondence verification','Your code: '+code+'\nExpires in 10 minutes. If you did not request it, ignore this message.');}catch{await e.DB.prepare('DELETE FROM challenges WHERE id=?').bind(challenge).run();return reply({error:'Could not send verification email.'},502);}return reply({challenge});}
 if(typeof p.challenge!=='string'||!/^[a-f0-9-]{36}$/.test(p.challenge)||typeof p.code!=='string'||!/^\d{6}$/.test(p.code))return reply({error:'Invalid code.'},400);
 const proof=await hash(e,[p.challenge,digest,p.code]);const row=await e.DB.prepare('DELETE FROM challenges WHERE id=? AND expires>? RETURNING proof,digest').bind(p.challenge,now).first();
 if(!row||row.proof!==proof||row.digest!==digest)return reply({error:'Verification failed or expired. Request a fresh code.'},403);
 if(!await quota(e,'s-user:'+user,3600000,3,now)||!await quota(e,'s-ip:'+ip,3600000,5,now)||!await quota(e,'s-office:'+office.id,3600000,10,now)||!await globalQuota(e,now))return reply({error:'Sending limit reached. Use the contact form.'},429);
 try{await mail(e,office.email,p.subject,p.message,p.email);}catch{return reply({error:'Mail rejected by the relay. No delivery confirmed.'},502);}return reply({accepted:true});
 }catch{return reply({error:'Relay unavailable. No delivery confirmed.'},503);}
 },async scheduled(event,e){if(e.DB)await cleanup(e,Date.now());}};
