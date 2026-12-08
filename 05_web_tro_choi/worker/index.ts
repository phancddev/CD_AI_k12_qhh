import {identity,password,token} from './auth'
import {lessons} from '../src/catalog.generated'
export {RoomDO} from './room'
export interface Env{DB:D1Database;ROOM:DurableObjectNamespace;ASSETS:Fetcher;JWT_SECRET:string;TEACHER_INVITE_CODE:string;TURNSTILE_SECRET:string;TURNSTILE_SITE_KEY:string;LOCAL_DEV?:string}
const json=(x:unknown,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}})
const fail=(msg:string,status:number)=>json({error:msg},status)
export default {async fetch(req:Request,e:Env){
 const u=new URL(req.url),p=u.pathname,local=e.LOCAL_DEV==='1'&&['localhost','127.0.0.1','gv.localhost','hs.localhost'].includes(u.hostname)
 const host=u.hostname==='gvcd.pcd.lol'||local&&u.hostname!=='hs.localhost'
 const player=u.hostname==='cdk12.pcd.lol'||local&&u.hostname==='hs.localhost'
 if(!host&&!player)return fail('Sai cổng',404)
 if(!/^\/(api|ws)\//.test(p)){ u.pathname=player?"/player":"/"; return e.ASSETS.fetch(new Request(u,req)) }
 const origin=req.headers.get('Origin')
 if(origin&&origin!==u.origin)return fail('Sai nguồn yêu cầu',403)
 const post=req.method==='POST'
 try{
 if(p.startsWith('/ws/')){
 if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return fail('Cần WebSocket',426)
 const [, ,role,x,y]=p.split('/')
 let session:string|null=null
 if(player&&role==='play')session=await e.DB.prepare('SELECT session_id FROM active_rooms WHERE room_key=? AND expires_at>?').bind(x+':'+y,Date.now()).first<string>('session_id')
 if(host&&role==='host'){const owner=await identity(req,e.JWT_SECRET)
 if(owner)session=await e.DB.prepare('SELECT s.id FROM lesson_sessions s JOIN classes c ON s.class_id=c.id WHERE s.id=? AND c.teacher_id=? AND s.status=\'active\'').bind(x,owner).first<string>('id')}
 if(!session)return fail('Phòng không mở',404)
 return e.ROOM.get(e.ROOM.idFromName(session)).fetch('https://room/'+role,{headers:{Upgrade:'websocket'}})
 }
 if(!host)return fail('Sai cổng',404)
 if(p==='/api/config')return json({siteKey:local?'':e.TURNSTILE_SITE_KEY})
 const b=post?await req.json() as Record<string,any>:{}
 if(post&&(p==='/api/register'||p==='/api/login')){
 const email=String(b.email).trim().toLowerCase()
 if(!/^\S+@\S+\.\S+$/.test(email)||email.length>254||typeof b.password!=='string'||b.password.length>256)return fail('Thông tin không hợp lệ',400)
 let id=crypto.randomUUID() as string
 if(p.endsWith('register')){
 if(b.password.length<10||!String(b.name||'').trim())return fail('Cần tên và mật khẩu từ 10 ký tự',400)
 if(!local){
 if(!e.TEACHER_INVITE_CODE||b.invite!==e.TEACHER_INVITE_CODE)return fail('Sai mã mời',403)
 const result=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:e.TURNSTILE_SECRET,response:String(b.challenge||'')})}).then(r=>r.json()) as {success:boolean;hostname:string}
 if(!result.success||result.hostname!==u.hostname)return fail('Kiểm tra Turnstile thất bại',403)}
 await e.DB.prepare('INSERT INTO teachers VALUES(?,?,?,?,?)').bind(id,email,b.name.slice(0,80),await password(b.password),Date.now()).run()
 }else{
 const t=await e.DB.prepare('SELECT id,password_hash FROM teachers WHERE email=?').bind(email).first<{id:string,password_hash:string}>()
 if(!t||await password(b.password,t.password_hash.split(':')[0])!==t.password_hash)return fail('Sai thông tin đăng nhập',401)
 id=t.id}
 return new Response('{}',{headers:{'Set-Cookie':'__Host-gv='+await token(id,e.JWT_SECRET)+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800','Cache-Control':'no-store'}})
 }
 const teacher=await identity(req,e.JWT_SECRET)
 if(!teacher)return fail('Cần đăng nhập',401)
 if(p==='/api/logout'&&post)return new Response('{}',{headers:{'Set-Cookie':'__Host-gv=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0'}})
 if(p==='/api/classes'){
 if(post){if(!/^[a-z0-9-]{2,32}$/.test(b.slug)||!String(b.name||'').trim())return fail('Kiểm tra tên lớp và slug',400)
 await e.DB.prepare("INSERT INTO classes VALUES(?,?,?,?,?,'group',?)").bind(crypto.randomUUID(),teacher,b.slug,b.name.slice(0,100),'2026-2027',Date.now()).run()}
 return json((await e.DB.prepare('SELECT id,slug,name FROM classes WHERE teacher_id=? ORDER BY created_at').bind(teacher).all()).results)}
 const m=/^\/api\/classes\/([^/]+)\/(history|sessions)$/.exec(p)
 if(!m)return fail('Không tìm thấy',404)
 const c=await e.DB.prepare('SELECT slug FROM classes WHERE id=? AND teacher_id=?').bind(m[1],teacher).first<{slug:string}>()
 if(!c)return fail('Không tìm thấy lớp',404)
 if(m[2]==='history')return json((await e.DB.prepare('SELECT * FROM lesson_sessions WHERE class_id=? ORDER BY started_at DESC').bind(m[1]).all()).results)
 if(!post||!Object.hasOwn(lessons,b.lesson)||!['group','individual'].includes(b.mode))return fail('Sai tiết hoặc chế độ',400)
 const id=crypto.randomUUID(),alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
 const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>alphabet[v%alphabet.length]).join('')
 const now=Date.now(),room=e.ROOM.get(e.ROOM.idFromName(id))
 await room.fetch('https://room/init',{method:'POST',body:JSON.stringify({id,lesson:b.lesson,mode:b.mode})})
 await e.DB.batch([e.DB.prepare("INSERT INTO lesson_sessions(id,class_id,teacher_id,lesson_id,room_code,mode,status,started_at) VALUES(?,?,?,?,?,'phone_qr','active',?)").bind(id,m[1],teacher,b.lesson,code,now),e.DB.prepare('INSERT INTO active_rooms VALUES(?,?,?,?)').bind(c.slug+':'+code,id,id,now+86400000)])
 return json({id,code,slug:c.slug})
 }catch(error){if(String(error).includes('UNIQUE'))return fail('Địa chỉ đã được sử dụng',409)
 console.error(String(error));return fail('Yêu cầu thất bại',400)}
}}
