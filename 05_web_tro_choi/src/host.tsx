import {useState,useEffect,useRef} from 'react'
import QRCode from 'qrcode'
import {lessons} from './catalog.generated'
import {initial,next,exercise,grade,registry,type State,type Answer} from './engine'
import {Form,Live,Timer,labels} from './round'
async function api(path:string,body?:object){const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const data=await r.json();if(!r.ok)throw Error(data.error);return data}
function report(rows:any[],format:string){
 const values:unknown[][]=[['Tiết','Trạng thái','Ngày dạy','Số người','Hoạt động','Lượt nộp','Tổng điểm','Phân bố'],...rows.flatMap(r=>(JSON.parse(r.summary_json||'{}').rounds||[{}]).map((a:any)=>[r.lesson_id,r.status,new Date(r.started_at).toISOString(),r.participant_count,a.id,a.count,a.points,JSON.stringify(a.tally||{})]))]
 const escape=(v:any)=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const content=format==='csv'?'\uFEFF'+values.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'):'<!doctype html><meta charset="utf-8"><title>Báo cáo lớp</title><table>'+values.map(row=>'<tr>'+row.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')+'</table>'
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:format==='csv'?'text/csv':'text/html'}));a.download='bao-cao-lop.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function Projector({id,start,leave}:{id:string,start:number,leave:()=>void}){
 const l=lessons[id],key='projector:'+id
 const [local,save]=useState<{s:State,answers:Record<string,Answer>}>(()=>JSON.parse(localStorage.getItem(key)||'null')||{s:{...initial(),index:start},answers:{}})
 const {s,answers}=local,a=l.activities[s.index],[err,warn]=useState('')
 function update(s:State,ans=answers){const data={s,answers:ans};localStorage.setItem(key,JSON.stringify(data));save(data);warn('')}
 useEffect(()=>{if(s.deadline&&s.phase==='ACTIVE'){const t=setTimeout(()=>update(next(s,l)),Math.max(0,s.deadline-Date.now()));return()=>clearTimeout(t)}},[local])
 return <><small>Máy chiếu trực tiếp · {labels[s.phase]} · {s.index+1}/{l.activities.length}</small><Timer state={s}/><h1>{s.phase==='LOBBY'?l.title:s.phase==='SUMMARY'?'Hoàn thành tiết học':a.prompt}</h1>
 {s.phase!=='SUMMARY'&&<button onClick={()=>update(next(s,l))}>{{LOBBY:'Bắt đầu',ACTIVE:'Khóa câu',LOCKED:'Mở giải thích',REVEAL_EXPLANATION:'Tiếp tục'}[s.phase]}</button>}
 {!['LOBBY','SUMMARY'].includes(s.phase)&&<Form key={a.id} a={exercise(a)} own={answers[a.id]} disabled={s.phase!=='ACTIVE'} submit={v=>{try{grade(a,v);update(s,{...answers,[a.id]:v})}catch(e){warn(String(e))}}}/>}
 {s.phase==='REVEAL_EXPLANATION'&&<aside><b>{a.requirementCode}</b><p>{a.explanation}</p>{registry[a.mechanic](a).map(f=>f.correct).filter(Boolean).join(' · ')}</aside>}
 <p role="alert">{err}</p><nav><button onClick={leave}>Về danh sách tiết</button><button onClick={()=>{if(confirm('Bắt đầu lại tiết này?'))update(initial(),{})}}>Dạy lại từ đầu</button></nav></>
}
function QR({room}:{room:any}){const url=(location.hostname.endsWith('localhost')||location.hostname==='127.0.0.1'?location.protocol+'//hs.localhost:'+location.port:'https://cdk12.pcd.lol')+'/'+room.slug+'/'+room.code
 const [img,set]=useState(''),[big,size]=useState(true)
 useEffect(()=>{QRCode.toDataURL(url,{width:320}).then(set)},[url])
 return <div className="qr">{img&&<img src={img} width={big?280:96} alt={'QR phòng '+room.code}/>}<a href={url}>{url}</a><p><button onClick={()=>size(!big)}>{big?'Thu nhỏ QR':'Phóng to QR'}</button></p></div>}
function Login({done}:{done:()=>void}){const [reg,toggle]=useState(false),[err,warn]=useState(''),[site,setSite]=useState(''),ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{api('config').then(d=>setSite(d.siteKey)).catch(e=>warn(e.message))},[])
 useEffect(()=>{if(!reg||!site)return;const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';let widget:string;script.onload=()=>{if(ref.current)widget=(window as any).turnstile.render(ref.current,{sitekey:site})};document.head.append(script);return()=>{if(widget)(window as any).turnstile.remove(widget);script.remove()}},[reg,site])
 return <section><h2>{reg?'Đăng ký giáo viên':'Đăng nhập giáo viên'}</h2><form onSubmit={async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.currentTarget));try{await api(reg?'register':'login',{...b,challenge:b['cf-turnstile-response']});done()}catch(e){warn(String(e));(window as any).turnstile?.reset()}}}><label>Email<input name="email" type="email" required/></label><label>Mật khẩu<input name="password" type="password" required minLength={reg?10:1}/></label>{reg&&<><label>Tên hiển thị<input name="name" required/></label><label>Mã mời<input name="invite"/></label><div ref={ref}/></>}<nav><button>{reg?'Tạo tài khoản':'Đăng nhập'}</button><button type="button" onClick={()=>toggle(!reg)}>{reg?'Đã có tài khoản':'Đăng ký'}</button></nav></form><p role="alert">{err}</p></section>}
export default function Host(){const [classes,setClasses]=useState<any[]|null>(null),[cid,choose]=useState(''),[history,setHistory]=useState<any[]>([]),[mode,setMode]=useState('group'),[err,warn]=useState(''),[room,enter]=useState<any>(null),[projection,project]=useState<{id:string,start:number}|null>(null)
 async function reload(){try{const c=await api('classes');setClasses(c);choose(id=>c.some((x:any)=>x.id===id)?id:c[0]?.id||'')}catch{setClasses(null)}}
 useEffect(()=>{reload()},[])
 useEffect(()=>{let current=true;setHistory([]);if(cid&&!room)api('classes/'+cid+'/history').then(h=>{if(current)setHistory(h)}).catch(e=>warn(e.message));return()=>{current=false}},[cid,room])
 function offline(id:string,start=0){if(room)localStorage.setItem('projector:'+id,JSON.stringify({s:{...initial(),index:start},answers:{}}));project({id,start})}
 if(projection)return <Projector {...projection} leave={()=>project(null)}/>
 if(room)return <Live host name="GV" path={'/ws/host/'+room.id} qr={<QR room={room}/>} offline={offline} leave={()=>enter(null)}/>
 return <><h1>Phòng dạy học AI</h1>{classes===null?<Login done={reload}/>:<><nav><button onClick={async()=>{await api('logout',{});choose('');setHistory([]);setClasses(null)}}>Đăng xuất</button></nav><section><h2>Lớp học</h2><label>Chọn lớp<select value={cid} onChange={e=>choose(e.target.value)}>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><details><summary>Tạo lớp học</summary><form onSubmit={async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.currentTarget));try{const c=await api('classes',b);setClasses(c);choose(c.find((x:any)=>x.slug===b.slug).id)}catch(e){warn(String(e))}}}><label>Tên lớp<input name="name" required/></label><label>Slug trên đường dẫn<input name="slug" pattern="[a-z0-9-]{2,32}" placeholder="12a1" required/></label><button>Tạo lớp</button></form></details><label>Hình thức tham gia<select value={mode} onChange={e=>setMode(e.target.value)}><option value="group">Theo nhóm</option><option value="individual">Cá nhân</option></select></label></section></>}
 <p role="alert">{err}</p><h2>Chương trình 12 tiết</h2>{Array.from({length:12},(_,i)=>{const id='tiet_'+String(i+1).padStart(2,'0'),l=lessons[id];return <div className="lesson" key={id}><strong>{l?.title||'Tiết '+(i+1)}</strong>{l?<nav><button onClick={()=>offline(id)}>Máy chiếu</button>{cid&&<button onClick={async()=>{try{enter(await api('classes/'+cid+'/sessions',{lesson:id,mode}))}catch(e){warn(String(e))}}}>Mở phòng QR</button>}</nav>:<small>Chờ nạp dữ liệu</small>}</div>})}
 {cid&&<section><h2>Lịch sử buổi dạy</h2>{history.length===0&&<p>Chưa có buổi dạy.</p>}{history.map(h=><p key={h.id}>{h.lesson_id} · {new Date(h.started_at).toLocaleString('vi-VN')} · {h.status} · {h.participant_count} người {h.status==='active'&&<button onClick={()=>enter({id:h.id,slug:classes?.find(c=>c.id===cid).slug,code:h.room_code})}>Trở lại phòng</button>}</p>)}{!!history.length&&<nav>{['csv','html'].map(f=><button key={f} onClick={()=>report(history,f)}>Xuất {f.toUpperCase()}</button>)}</nav>}</section>}</>
}
