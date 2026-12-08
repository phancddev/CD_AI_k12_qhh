const enc=new TextEncoder()
const b64=(v:ArrayBuffer|Uint8Array)=>btoa(String.fromCharCode(...new Uint8Array(v as ArrayBuffer))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')
const bytes=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
export async function password(value:string,salt=b64(crypto.getRandomValues(new Uint8Array(16)))){
 const key=await crypto.subtle.importKey('raw',enc.encode(value),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:100000},key,256)
 return salt+':'+b64(bits)
}
const header=b64(enc.encode('{"alg":"HS256","typ":"JWT"}'))
function key(secret:string){if(!secret||secret.length<32)throw Error('JWT secret');return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
export async function token(id:string,secret:string){
 const payload=header+'.'+b64(enc.encode(JSON.stringify({sub:id,exp:Math.floor(Date.now()/1000)+28800})))
 return payload+'.'+b64(await crypto.subtle.sign('HMAC',await key(secret),enc.encode(payload)))
}
export async function identity(req:Request,secret:string){
 try{const [h,p,s]=(/(?:^|; )__Host-gv=([^;]+)/.exec(req.headers.get('Cookie')||'')?.[1]||'').split('.')
 if(h!==header||!await crypto.subtle.verify('HMAC',await key(secret),bytes(s),enc.encode(h+'.'+p)))return null
 const claims=JSON.parse(new TextDecoder().decode(bytes(p)));return claims.exp>Date.now()/1000?claims.sub:null}catch{return null}
}
