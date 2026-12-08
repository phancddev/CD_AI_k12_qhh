import {useState,useEffect} from 'react'
import type {Answer,Field} from './engine'
export function Form({a,own,disabled,submit}:{a:any,own?:Answer,disabled:boolean,submit:(v:Answer)=>void}){
 const [draft,set]=useState<Answer>(own||{}),[groups,select]=useState<string[]>(Object.keys(own||{}).map(k=>k.split('.')[0]))
 const value=own||draft
 const fields=(group?:string)=>a.fields.filter((f:Field)=>f.group===group).map((f:Field)=><label key={f.key}>{f.label}
 {f.options?<select disabled={disabled||!!own} required={!f.optional} value={value[f.key]||''} onChange={e=>set({...draft,[f.key]:e.target.value})}><option value="">Chọn…</option>{f.options.map(o=><option key={o}>{o}</option>)}</select>:<input disabled={disabled||!!own} maxLength={500} required={!f.optional} value={value[f.key]||''} onChange={e=>set({...draft,[f.key]:e.target.value})}/>}</label>)
 return <form onSubmit={e=>{e.preventDefault();submit(draft)}}>
 {a.cards?.map((c:any)=><details key={c.number}><summary>{c.card} · {c.title}</summary><p>{c.number} · {c.article} · {c.effective}</p><p>{c.scope}</p><blockquote>{c.quote}</blockquote>{c.meaning}</details>)}
 {a.evidence&&<details><summary>Hồ sơ minh chứng</summary>{Object.entries(a.evidence).map(([k,v])=><p key={k}><b>{k}</b> · {String(v)}</p>)}</details>}
 {a.stages?.map((s:any)=><fieldset key={s.id}><label><input type="checkbox" checked={groups.includes(s.id)||!!own?.[s.id+'.role']} disabled={disabled||!!own} onChange={e=>{select(e.target.checked?[...groups,s.id]:groups.filter(g=>g!==s.id));if(!e.target.checked)set(Object.fromEntries(Object.entries(draft).filter(([k])=>!k.startsWith(s.id+'.'))))}}/>{s.id} · {s.label}</label>{(groups.includes(s.id)||own?.[s.id+'.role'])&&<><p>{s.incident}</p>{fields(s.id)}</>}</fieldset>)}
 {a.fields.length===1&&a.fields[0].options?<div className={'choices '+a.mechanic}>{a.fields[0].options.map((o:string,i:number)=><button type="button" disabled={disabled||!!own} aria-pressed={value[a.fields[0].key]===o} key={o} onClick={()=>submit({[a.fields[0].key]:o})}><b>{String.fromCharCode(65+i)}</b> {o}</button>)}</div>:<>{fields()}<button disabled={disabled||!!own||groups.length<a.min}>Gửi phiếu</button></>}
 {own&&<p role="status">Đã ghi nhận lựa chọn</p>}</form>
}
export function Timer({state}:{state:any}){const [now,set]=useState(Date.now)
 useEffect(()=>{if(state.deadline){const t=setInterval(()=>set(Date.now()),250);return()=>clearInterval(t)}},[state.deadline])
 return state.deadline||state.remaining?<b>{Math.ceil((state.remaining||Math.max(0,state.deadline-now))/1000)} giây {state.remaining?'· Tạm dừng':''}</b>:null}
export const labels:Record<string,string>={LOBBY:'Đợi vào lớp',ACTIVE:'Đang trả lời',LOCKED:'Đã khóa câu',REVEAL_EXPLANATION:'Giải thích',SUMMARY:'Tổng kết'}
export function Live({path,name,host=false,qr,leave,offline}:{path:string,name:string,host?:boolean,qr?:React.ReactNode,leave?:()=>void,offline?:(lesson:string,index:number)=>void}){
 const [msg,set]=useState<any>(),[socket,connect]=useState<WebSocket>(),[status,info]=useState('Đang kết nối'),[error,warn]=useState('')
 useEffect(()=>{const key='sessionToken:'+path;let token=localStorage.getItem(key)
 if(!token){token=crypto.randomUUID();localStorage.setItem(key,token)}
 let stopped=false,delay=500,t:ReturnType<typeof setTimeout>,ws:WebSocket
 function open(){ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+path)
 ws.onopen=()=>ws.send(JSON.stringify({type:'hello',name,token}))
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.error){warn(m.error);return}delay=500;warn('');info('Đã kết nối');set(m);connect(ws)}
 ws.onclose=e=>{connect(undefined);info(e.reason||'Đang nối lại…');if(!stopped&&![1008,1000].includes(e.code)){t=setTimeout(open,delay);delay=Math.min(delay*2,15000)}}}
 open();return()=>{stopped=true;clearTimeout(t);ws.close()}},[path,name])
 const s=msg?.state
 const send=(type:string,extra={})=>socket?.readyState===1&&socket.send(JSON.stringify({type,index:s.index,phase:s.phase,...extra}))
 return <><small role="status">{status} {s&&' · '+labels[s.phase]} {s&&' · '+(s.mode==='group'?'Theo nhóm':'Cá nhân')}</small><p role="alert">{error}</p>
 {host&&qr}
 {s&&<><Timer state={s}/><h1>{s.phase==='SUMMARY'?'Đã kết thúc buổi học':msg.activity?.prompt||'Phòng chờ'}</h1>
 {host&&s.phase!=='SUMMARY'&&<nav><button disabled={!socket} onClick={()=>send('next')}>{{LOBBY:'Bắt đầu',ACTIVE:'Khóa câu',LOCKED:'Mở giải thích',REVEAL_EXPLANATION:'Tiếp tục'}[s.phase as string]}</button><button onClick={()=>send('lock')}>{s.locked?'Cho vào trễ':'Khóa phòng'}</button><button onClick={()=>send('ranking')}>{s.ranking?'Ẩn':'Hiện'} xếp hạng</button>{(s.deadline>0||s.remaining>0)&&<button onClick={()=>send('pause')}>Tạm dừng / Tiếp tục</button>}<button onClick={()=>{if(confirm('Đóng phòng và lưu tổng kết?'))send('close')}}>Đóng phiên</button>{offline&&<button onClick={()=>offline(s.lesson,s.index)}>Tiếp tục trên máy chiếu</button>}</nav>}
 {msg.activity&&s.phase!=='SUMMARY'&&<Form key={msg.activity.id} a={msg.activity} own={msg.own} disabled={host||!socket||s.phase!=='ACTIVE'||!!s.remaining} submit={value=>send('answer',{value})}/>}
 {msg.reveal&&<aside><b>{msg.reveal.code} · Giải thích</b><p>{msg.reveal.explanation}</p>{msg.reveal.keys.join(' · ')}</aside>}
 {host&&<section><h2>{msg.stats.count} lượt nộp</h2>{Object.entries(msg.stats.tally).map(([k,n])=><label key={k}>{k} · {Math.round(Number(n)*100/msg.stats.count)}%<progress value={Number(n)} max={msg.stats.count}/></label>)}<details><summary>Danh sách lớp ({msg.roster.length})</summary>{msg.roster.map((p:any)=><p key={p.id}>{p.name} <button onClick={()=>send('kick',{id:p.id})}>Mời ra</button></p>)}</details></section>}
 {msg.ranking&&<aside><h2>Bảng xếp hạng</h2><ol>{msg.ranking.map((p:any,i:number)=><li key={i}>{p.name} · {p.score} điểm</li>)}</ol></aside>}</>}
 {leave&&<button onClick={leave}>Về lớp học</button>}</>
}
