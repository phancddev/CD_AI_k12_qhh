import type {Env} from './index'
import {lessons} from '../src/catalog.generated'
import {exercise,grade,initial,next,registry,type State} from '../src/engine'
const idle=45*60000
const inappropriate=(s:string)=>/địt|đụ má|đéo|\bdm\b|\bdcm\b/i.test(s.normalize('NFC'))
type Room=State&{id:string,lesson:string,mode:string,touched:number,closing?:string}
type Peer={role:string,token?:string}
export class RoomDO{
 sql:SqlStorage
 constructor(private ctx:DurableObjectState,private env:Env){
 this.sql=ctx.storage.sql
 this.sql.exec('CREATE TABLE IF NOT EXISTS room(data TEXT); CREATE TABLE IF NOT EXISTS players(token TEXT PRIMARY KEY,name TEXT,kicked INTEGER DEFAULT 0); CREATE TABLE IF NOT EXISTS answers(token TEXT,idx INTEGER,data TEXT,score INTEGER,PRIMARY KEY(token,idx));')
 }
 read(){return JSON.parse(this.sql.exec('SELECT data FROM room').one().data as string) as Room}
 async save(r:Room){this.sql.exec('UPDATE room SET data=?',JSON.stringify(r));await this.ctx.storage.setAlarm(Math.min(r.touched+idle,r.deadline||Infinity))}
 async fetch(req:Request){const role=new URL(req.url).pathname.slice(1)
 if(role==='init'){const r={...initial(),...await req.json() as object,touched:Date.now()} as Room
 this.sql.exec('INSERT INTO room VALUES(?)',JSON.stringify(r));await this.save(r);return new Response('ok')}
 if(this.read().closing)return new Response('Đã đóng',{status:410})
 const pair=new WebSocketPair();this.ctx.acceptWebSocket(pair[1]);pair[1].serializeAttachment({role});return new Response(null,{status:101,webSocket:pair[0]})
 }
 stats(index:number){
 const tally:Record<string,number>=Object.create(null)
 const rows=this.sql.exec('SELECT data FROM answers WHERE idx=?',index).toArray()
 for(const row of rows){const v=JSON.parse(String(row.data));for(const [k,val] of Object.entries(v)){
 if(k.endsWith('.role')||k==='choice'||k==='cell'||k==='vote'){const label=k.endsWith('.role')?k.split('.')[0]:String(val);tally[label]=(tally[label]||0)+1}}}
 return {count:rows.length,tally}
 }
 snapshot(ws:WebSocket,r:Room){const peer=ws.deserializeAttachment() as Peer
 if(!peer.token)return
 const a=lessons[r.lesson].activities[r.index],host=peer.role==='host'
 const reveal=r.phase==='REVEAL_EXPLANATION'
 const own=host?null:this.sql.exec('SELECT data FROM answers WHERE token=? AND idx=?',peer.token,r.index).toArray()[0]
 const roster=host?this.sql.exec('SELECT rowid AS id,name FROM players WHERE kicked=0').toArray():undefined
 const ranking=r.ranking?this.sql.exec('SELECT name,SUM(score) AS score FROM players JOIN answers USING(token) WHERE kicked=0 GROUP BY token ORDER BY score DESC LIMIT 10').toArray():undefined
 ws.send(JSON.stringify({state:r,activity:r.phase==='LOBBY'?null:exercise(a),reveal:reveal?{explanation:a.explanation,code:a.requirementCode,keys:registry[a.mechanic](a).map(f=>f.correct).filter(Boolean)}:null,own:own&&JSON.parse(String(own.data)),roster,ranking,stats:host?this.stats(r.index):undefined}))
 }
 broadcast(r:Room,hostOnly=false){for(const ws of this.ctx.getWebSockets()){if(hostOnly&&ws.deserializeAttachment()?.role!=='host')continue
 try{this.snapshot(ws,r)}catch{ws.close(1011,'Kết nối lại')}}}
 async webSocketMessage(ws:WebSocket,raw:string|ArrayBuffer){try{
 if(typeof raw!=='string'||raw.length>16000)throw Error('Gói tin không hợp lệ')
 const b=JSON.parse(raw),p=ws.deserializeAttachment() as Peer,r=this.read(),l=lessons[r.lesson]
 if(r.closing)throw Error('Phòng đã đóng')
 if(b.type==='hello'&&!p.token){
 if(!/^[a-f0-9-]{36}$/.test(b.token))throw Error('Mã nối lại không hợp lệ')
 if(p.role==='play'){
 const exists=this.sql.exec('SELECT kicked FROM players WHERE token=?',b.token).toArray()[0]
 if(exists?.kicked||!exists&&r.locked){ws.close(1008,'Phòng đã khóa');return}
 if(!exists){if(typeof b.name!=='string'||!b.name.trim()||b.name.length>32||inappropriate(b.name))throw Error('Hãy chọn biệt danh khác')
 this.sql.exec('INSERT INTO players(token,name) VALUES(?,?)',b.token,b.name.trim())}}
 ws.serializeAttachment({...p,token:b.token});this.snapshot(ws,r);this.broadcast(r,true)
 }else if(!p.token)throw Error('Hãy vào phòng')
 else if(p.role==='play'){
 if(b.type!=='answer'||r.phase!=='ACTIVE'||b.index!==r.index||r.remaining||r.deadline&&Date.now()>=r.deadline)throw Error('Câu đã khóa')
 const score=grade(l.activities[r.index],b.value)
 if(inappropriate(JSON.stringify(b.value)))throw Error('Hãy chỉnh lại nội dung')
 this.sql.exec('INSERT OR IGNORE INTO answers VALUES(?,?,?,?)',p.token,r.index,JSON.stringify(b.value),score)
 this.snapshot(ws,r);this.broadcast(r,true)
 }else{
 if(b.index!==r.index||b.phase!==r.phase)throw Error('Màn hình đã chuyển chặng')
 switch(b.type){
 case 'next': Object.assign(r,next(r,l));break
 case 'lock':r.locked=!r.locked;break
 case 'ranking':r.ranking=!r.ranking;break
 case 'pause':if(r.remaining){r.deadline=Date.now()+r.remaining;r.remaining=0}else if(r.deadline){r.remaining=Math.max(1,r.deadline-Date.now());r.deadline=0}break
 case 'kick':{const row=this.sql.exec('SELECT token FROM players WHERE rowid=?',b.id).toArray()[0];if(row){this.sql.exec('UPDATE players SET kicked=1 WHERE token=?',row.token);for(const sock of this.ctx.getWebSockets())if(sock.deserializeAttachment()?.token===row.token)sock.close(1008,'Đã rời phòng')}break}
 case 'close':await this.finish(r,'completed');return
 default:throw Error('Lệnh không hợp lệ')}
 if(r.phase==='SUMMARY'){await this.finish(r,'completed');return}
 r.touched=Date.now();await this.save(r);this.broadcast(r);return}
 r.touched=Date.now();await this.save(r)
 }catch(e){ws.send(JSON.stringify({error:e instanceof Error?e.message:'Lỗi phòng'}))}}
 async finish(r:Room,status:string){
 r.closing=status;r.phase='SUMMARY';r.deadline=0
 this.sql.exec('UPDATE room SET data=?',JSON.stringify(r));await this.ctx.storage.setAlarm(Date.now()+60000)
 const rounds=lessons[r.lesson].activities.map((a,i)=>({id:a.id,...this.stats(i),points:this.sql.exec('SELECT coalesce(sum(score),0) AS n FROM answers WHERE idx=?',i).one().n}))
 const count=this.sql.exec('SELECT count(*) AS n FROM players').one().n
 await this.env.DB.batch([this.env.DB.prepare("UPDATE lesson_sessions SET status=?,summary_json=?,participant_count=?,ended_at=? WHERE id=? AND status='active'").bind(status,JSON.stringify({rounds}),count,Date.now(),r.id),this.env.DB.prepare('DELETE FROM active_rooms WHERE session_id=?').bind(r.id)])
 this.broadcast(r);for(const ws of this.ctx.getWebSockets())ws.close(1000,'Kết thúc')
 await this.ctx.storage.deleteAlarm()
 }
 async alarm(){const r=this.read();if(r.closing||Date.now()>=r.touched+idle)return this.finish(r,r.closing||'auto_closed')
 if(r.phase==='ACTIVE'&&r.deadline&&Date.now()>=r.deadline)Object.assign(r,next(r,lessons[r.lesson]))
 await this.save(r);this.broadcast(r)}
 webSocketClose(ws:WebSocket,code:number){ws.close(code===1006?1000:code)}
}
