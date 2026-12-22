import {env} from 'cloudflare:workers'
import {getDb} from '@/db'
import {records} from '@/db/schema'
import {eq,and,desc} from 'drizzle-orm'
import {z} from 'zod'
export const dynamic='force-dynamic'

const schema=z.object({id:z.string().uuid().optional(),area:z.enum(['L','W','H','J','T','M','F','P']),ref:z.string().max(100).nullable(),
 track:z.string().uuid().nullable().optional(),status:z.string().max(35).nullable().optional(),
 title:z.string().trim().min(1).max(100),notes:z.string().max(4000),date:z.string().date(),
 x:z.number().min(100).max(1000),y:z.number().min(-125).max(1400),
 height:z.number().nonnegative().max(500).nullable(),spread:z.number().nonnegative().max(500).nullable(),
 updated:z.number().int().optional(),clear:z.boolean().optional()})
function ownerId(req:Request){return req.headers.get('oai-authenticated-user-id') || (process.env.NODE_ENV==='development'?'preview':null)}
const json=(object:unknown,status=200)=>Response.json(object,{status,headers:{'cache-control':'private, no-store'}})
function clean(row:typeof records.$inferSelect){const {owner,photo,...data}=row;return {...data,photo:photo?'/api/photo?id='+row.id+'&v='+row.updated:null}}
export async function GET(req:Request){
 const owner=ownerId(req)
 if(!owner)return json({error:'Sign in to access your journal.'},401)
 const data=await getDb().select().from(records).where(eq(records.owner,owner)).orderBy(desc(records.date),desc(records.updated))
 return json(data.map(clean))
}
export async function POST(req:Request){
 const owner=ownerId(req)
 if(!owner||req.headers.get('x-garden')!=='1')return json({error:'Please sign in again.'},403)
 if(Number(req.headers.get('content-length'))>12000000)return json({error:'Choose a smaller image.'},413)
 const form=await req.formData()
 let body
 try{body=schema.parse(JSON.parse(String(form.get('data'))))}catch{return json({error:'Check the date, location and measurements.'},400)}
 const {id,clear,updated,...values}=body,db=getDb()
 const prior=id?(await db.select().from(records).where(and(eq(records.owner,owner),eq(records.id,id))).limit(1))[0]:null
 if(id&&(!prior||prior.updated!==updated))return json({error:'This entry changed. Reload to view the latest version.'},409)
 const file=form.get('file')
 let photo=clear?null:prior?.photo||null
 if(file instanceof File&&file.size){
   if(file.size>10000000||file.type!=='image/jpeg')return json({error:'Choose an image under 10 MB.'},413)
   const bytes=await file.arrayBuffer(),head=new Uint8Array(bytes)
   if(head[0]!==255||head[1]!==216||head[2]!==255)return json({error:'Invalid picture.'},400)
   photo='journal/'+crypto.randomUUID()+'.jpg'
   await env.BUCKET!.put(photo,bytes,{httpMetadata:{contentType:'image/jpeg'}})
 }
 const row={...values,id:id||crypto.randomUUID(),updated:Date.now(),owner,photo}
 try{
 const [saved]=prior?await db.update(records).set(row).where(and(eq(records.id,prior.id),eq(records.owner,owner),eq(records.updated,prior.updated))).returning():await db.insert(records).values(row).returning()
 if(!saved)throw Error()
 if(prior?.photo&&prior.photo!==photo)await env.BUCKET!.delete(prior.photo).catch(()=>{})
 return json(clean(saved))
 }catch{
 if(photo&&photo!==prior?.photo)await env.BUCKET!.delete(photo).catch(()=>{})
 return json({error:'Could not save. Refresh if this entry was edited elsewhere.'},409)
 }
}
export async function DELETE(req:Request){
 const owner=ownerId(req)
 if(!owner||req.headers.get('x-garden')!=='1')return json({error:'Please sign in again.'},403)
 const {id,updated}=await req.json() as {id:string,updated:number}
 const [row]=await getDb().delete(records).where(and(eq(records.owner,owner),eq(records.id,id),eq(records.updated,updated))).returning()
 if(!row)return json({error:'Entry changed. Refresh and try again.'},409)
 if(row.photo)await env.BUCKET!.delete(row.photo)
 return json({ok:true})
}
