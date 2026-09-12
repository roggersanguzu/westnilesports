import {NextResponse} from "next/server";
import {z} from "zod";
import {createHash} from "crypto";
import {connectMongo} from "@/lib/mongodb";
import {AnalyticsEvent} from "@/models/AnalyticsEvent";
import {NewsRecord} from "@/models/NewsRecord";
import {Article} from "@/models/Article";
import {fail,sameOrigin,ApiError} from "@/lib/apiSupport";
const rate=new Map<string,{count:number;until:number}>();
const schema=z.object({eventId:z.uuid(),path:z.string().max(200).regex(/^\/[a-zA-Z0-9/_-]*$/)});
export async function POST(request:Request){try{
  sameOrigin(request);const input=schema.parse(await request.json());
  if(/^\/(api|admin|superadmin|contributor|login|join|account)(\/|$)/.test(input.path))return new NextResponse(null,{status:204});
  const key=createHash("sha256").update(request.headers.get("x-forwarded-for")||"local").digest("hex");
  const existing=rate.get(key),window=existing&&existing.until>Date.now()?existing:{count:0,until:Date.now()+60000};
  if(++window.count>60)throw new ApiError(429,"Please wait before sending more activity.");rate.set(key,window);
  if(rate.size>5000)for(const [id,value] of rate)if(value.until<Date.now())rate.delete(id);
  await connectMongo();const saved=await AnalyticsEvent.updateOne({eventId:input.eventId},{$setOnInsert:{...input,occurredAt:new Date()}},{upsert:true});
  if(saved.upsertedCount){const [,section,slug]=input.path.split("/");if(section==="newswire"&&slug)await NewsRecord.updateOne({externalId:slug},{$inc:{views:1}});if(section==="stories"&&slug)await Article.updateOne({slug,status:"PUBLISHED"},{$inc:{views:1}});}
  return new NextResponse(null,{status:204});
}catch(error){return fail(error);}}
