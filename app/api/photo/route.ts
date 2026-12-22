import {env} from 'cloudflare:workers'
import {getDb} from '@/db'
import {records} from '@/db/schema'
import {eq,and} from 'drizzle-orm'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 const owner=req.headers.get('oai-authenticated-user-id')||(process.env.NODE_ENV==='development'?'preview':null)
 if(!owner)return new Response(null,{status:401})
 const id=new URL(req.url).searchParams.get('id')||''
 const [r]=await getDb().select().from(records).where(and(eq(records.owner,owner),eq(records.id,id))).limit(1)
 const file=r?.photo&&await env.BUCKET!.get(r.photo)
 if(!file)return new Response(null,{status:404})
 return new Response(file.body as unknown as ReadableStream,{headers:{'content-type':'image/jpeg','cache-control':'private, max-age=3600','x-content-type-options':'nosniff'}})
}
