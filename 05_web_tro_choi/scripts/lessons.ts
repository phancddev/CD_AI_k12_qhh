import { readdirSync,readFileSync,writeFileSync } from 'node:fs'
import { z } from 'zod'
const str=z.string().min(1), strings=z.array(str).nonempty(), idx=z.number().int().nonnegative()
const choice=z.object({options:strings,correctIndex:idx}).refine(x=>x.correctIndex<x.options.length)
const variants={
 lifecycle_checkpoints:z.object({minCheckpoints:idx,stages:z.array(z.object({id:str,stageName:str,incident:str,ownerOptions:strings,correctOwnerIndex:idx,consequenceOptions:strings,correctConsequenceIndex:idx})).nonempty()}),
 category_match:z.object({categories:strings,items:z.array(z.object({prompt:str,correctCategoryIndex:idx})).nonempty()}),
 criteria_evidence:z.object({cards:z.array(z.object({title:str,number:str,effective:str,scope:str})),evidence:z.record(str,str),statusOptions:strings,rows:z.array(z.object({prompt:str,status:str,evidenceId:str})).nonempty()}),
 role_match:z.object({rows:z.array(choice).nonempty()}),
 order_and_short_text:z.object({steps:z.array(z.object({id:str,label:str})).nonempty(),correctOrder:strings,shortTextPrompt:str}),
 multi_select:z.object({options:strings,correctIndices:z.array(idx).nonempty()}),short_text:z.object({}),
 single_choice:choice,ab_matrix:z.object({cases:z.array(z.object({question:str,reference:str,A:z.object({answer:str,correct:z.boolean()}),B:z.object({answer:str,correct:z.boolean()})})).nonempty(),errorOptions:strings})
}
const activity=z.object({id:str,prompt:str,phase:z.enum(['warmup','practice','assessment']),defaultMode:z.enum(['phone_qr','projector_direct']),mechanic:z.enum(['checkpoint_gate','speed_quiz','quick_digital_card','fact_check_live_eval','risk_matrix_3x3','council_vote','policy_wall','red_team_sandbox']),explanation:str}).passthrough().superRefine((a,c)=>{
 let schema:z.ZodTypeAny|undefined
 if(a.mechanic==='quick_digital_card'||a.mechanic==='fact_check_live_eval'){
 const key=String(a.mechanic==='quick_digital_card'?a.cardVariant:a.evalVariant)
 if((a.mechanic==='fact_check_live_eval')!==['single_choice','ab_matrix'].includes(key))return c.addIssue({code:'custom',message:'Sai biến thể'})
 schema=Object.hasOwn(variants,key)?variants[key as keyof typeof variants]:undefined
 }else schema=['speed_quiz','checkpoint_gate'].includes(a.mechanic)?choice:z.object({})
 if(!schema?.safeParse(a).success)c.addIssue({code:'custom',message:'Sai cấu trúc '+a.id})
})
const files=readdirSync('data').filter(x=>/^tiet_.*\.json$/.test(x))
const imports=files.map((f,i)=>{
 const d=z.object({lessonId:z.string().regex(/^tiet_(0[1-9]|1[0-2])$/),title:str,coreCodes:strings,activities:z.array(activity).nonempty()}).parse(JSON.parse(readFileSync('data/'+f,'utf8')))
 if(f!==d.lessonId+'.json'||new Set(d.activities.map(a=>a.id)).size!==d.activities.length)throw Error(f)
 console.log(d.lessonId,d.activities.length)
 return 'import lesson'+i+' from "../data/'+f+'"'
})
writeFileSync('src/catalog.generated.ts',imports.join('\n')+'\nexport const lessons: Record<string,Lesson> = Object.fromEntries(['+files.map((_,i)=>'lesson'+i).join(',')+'].map(l=>[l.lessonId,l]))\nimport type {Lesson} from "./engine"\n')
