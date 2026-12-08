import {useState} from 'react'
import {Live} from './round'
export default function Player(){const path='/ws/play'+location.pathname,key='nickname:'+path
 const [name,set]=useState(localStorage.getItem(key)||'')
 if(!/^\/[a-z0-9-]{2,32}\/[A-Z2-9]{6}$/.test(location.pathname))return <h1>Quét mã QR trên máy chiếu để vào lớp</h1>
 return name?<><Live name={name} path={path}/><button onClick={()=>{localStorage.removeItem(key);set('')}}>Nhập lại biệt danh</button></>:<><h1>Vào phòng học</h1><form onSubmit={e=>{e.preventDefault();const n=String(new FormData(e.currentTarget).get('name')).trim();if(n){localStorage.setItem(key,n);set(n)}}}><label>Biệt danh hoặc tên nhóm<input autoComplete="off" name="name" maxLength={32} required/></label><button>Tham gia</button></form></>}
