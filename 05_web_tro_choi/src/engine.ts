// The importer validates the variant-specific JSON before either bundle is built.
export type Activity={id:string,prompt:string,mechanic:string,explanation:string,[key:string]:any}
export type Lesson={lessonId:string,title:string,activities:Activity[]}
export type Field={key:string,label:string,options?:string[],correct?:string,optional?:boolean,group?:string}
export type Answer=Record<string,string>
type Builder=(a:Activity)=>Field[]
const pick=(key:string,label:string,options:string[],correct?:string):Field=>({key,label,options,correct})
const choice:Builder=a=>[pick('choice','Phương án',a.options,a.options[a.correctIndex])]
const cards:Record<string,Builder>={
 lifecycle_checkpoints:a=>a.stages.flatMap((s:any)=>[
 {...pick(s.id+'.role','Người chịu trách nhiệm',s.ownerOptions,s.ownerOptions[s.correctOwnerIndex]),group:s.id},
 {...pick(s.id+'.effect','Hậu quả nếu bỏ qua',s.consequenceOptions,s.consequenceOptions[s.correctConsequenceIndex]),group:s.id}]),
 category_match:a=>a.items.map((r:any,i:number)=>pick(String(i),r.prompt,a.categories,a.categories[r.correctCategoryIndex])),
 role_match:a=>a.rows.map((r:any,i:number)=>pick(String(i),r.prompt,r.options,r.options[r.correctIndex])),
 criteria_evidence:a=>a.rows.flatMap((r:any,i:number)=>[pick(i+'.status',r.prompt,a.statusOptions,r.status),pick(i+'.evidence','Dấu vết',Object.keys(a.evidence),r.evidenceId)]),
 order_and_short_text:a=>[...a.steps.map((_:any,i:number)=>pick('step'+i,'Bước '+(i+1),a.steps.map((s:any)=>s.label).reverse(),a.steps.find((s:any)=>s.id===a.correctOrder[i]).label)),{key:'audit',label:a.shortTextPrompt,optional:true}],
 multi_select:a=>a.options.map((o:string,i:number)=>pick(String(i),o,['Chọn','Bỏ qua'],a.correctIndices.includes(i)?'Chọn':'Bỏ qua')),
 short_text:a=>[{key:'text',label:a.shortTextPrompt||'Ý kiến của em'}]
}
export const registry:Record<string,Builder>={
 checkpoint_gate:choice,speed_quiz:choice,quick_digital_card:a=>cards[a.cardVariant](a),
 fact_check_live_eval:a=>a.evalVariant==='single_choice'?choice(a):a.cases.flatMap((c:any)=>['A','B'].map(k=>pick(c.id+k,c.question+' · '+k+': '+c[k].answer+' · Đối chiếu: '+c.reference,['Đúng',...a.errorOptions],c[k].correct?'Đúng':c[k].error))),
 risk_matrix_3x3:a=>[pick('cell','Ghim tọa độ',Array.from({length:9},(_,i)=>'ABC'[Math.floor(i/3)]+(i%3+1))),{key:'law',label:'Căn cứ',options:a.legalOptions||[a.legalRef||'Thảo luận trên lớp']}],
 council_vote:a=>[pick('vote','Biểu quyết',a.options||['Đồng ý','Đề nghị sửa'])],
 policy_wall:a=>[{key:'proposal',label:'Đề xuất của nhóm'}],
 red_team_sandbox:a=>(a.cases||[{id:1,prompt:a.prompt}]).flatMap((c:any)=>[pick(c.id+'result',c.prompt||c.question,['PASS','FAIL']),pick(c.id+'owner','Vai phụ trách',a.roles||['Dữ liệu','Phát triển','Kiểm thử','Vận hành'])])
}
export function exercise(a:Activity){
 const fields=registry[a.mechanic](a)
 return {id:a.id,mechanic:a.mechanic,prompt:a.prompt,fields:fields.map(({correct,...f})=>f),min:a.minCheckpoints||0,stages:a.stages?.map((s:any)=>({id:s.id,label:s.stageName,incident:s.incident})),cards:a.cards,evidence:a.evidence,order:a.cardVariant==='order_and_short_text'}
}
export function grade(a:Activity,v:Answer){
 const fields=registry[a.mechanic](a)
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!fields.some(f=>f.key===k)))throw Error('Phiếu không hợp lệ')
 const selected=fields.filter(f=>!f.group||fields.some(g=>g.group===f.group&&v[g.key]))
 if(a.minCheckpoints&&selected.length<2*a.minCheckpoints)throw Error('Chọn đủ số chốt yêu cầu')
 if(a.correctOrder&&new Set(a.steps.map((_:any,i:number)=>v['step'+i])).size!==a.steps.length)throw Error('Mỗi bước chỉ chọn một lần')
 for(const f of selected){const value=v[f.key];if(!value&&f.optional)continue
 if(typeof value!=='string'||!value.trim()||value.length>500||f.options&&!f.options.includes(value))throw Error('Hoàn thiện các mục đã chọn')}
 return selected.filter(f=>f.correct!==undefined&&v[f.key]===f.correct).length
}
export const initial=()=>({phase:'LOBBY',index:0,locked:false,ranking:false,deadline:0,remaining:0})
export type State=ReturnType<typeof initial>
export function next(s:State,l:Lesson,now=Date.now()):State{
 if(s.phase==='SUMMARY')return s
 if(s.phase==='ACTIVE')return {...s,phase:'LOCKED',deadline:0,remaining:0}
 if(s.phase==='LOCKED')return {...s,phase:'REVEAL_EXPLANATION'}
 const index=s.index+Number(s.phase==='REVEAL_EXPLANATION')
 if(index>=l.activities.length)return {...s,phase:'SUMMARY'}
 const a=l.activities[index]
 return {...s,index,phase:'ACTIVE',ranking:a.mechanic==='speed_quiz',deadline:a.timeLimitSec?now+a.timeLimitSec*1000:0,remaining:0}
}
