import {randomUUID} from "crypto";
import {supporterState} from "@/lib/supporterStore";
import {NextResponse} from "next/server";
import {Types} from "mongoose";
import {z} from "zod";
import {activeActor,ApiError,fail,privateHeaders,sameOrigin} from "@/lib/apiSupport";
import {SupporterSubmission} from "@/models/SupporterSubmission";
import {SourceData} from "@/models/SourceData";
import {NewsRecord} from "@/models/NewsRecord";
import {ContactSubmission} from "@/models/ContactSubmission";
import {NewsletterSubscription} from "@/models/NewsletterSubscription";
import {activitySchema} from "@/lib/supporterSchema";
import {getLocalNews} from "@/lib/localNews";
const roles=["ADMIN","SUPER_ADMIN"];
const resourceSchema=z.enum(["submissions","news","contacts","newsletter","datasets"]);
export async function GET(request:Request){try{
  await activeActor(roles);const query=new URL(request.url).searchParams,resource=resourceSchema.parse(query.get("resource")||"submissions");
  const page=Math.max(1,Math.min(10000,Number(query.get("page"))||1)),filter:Record<string,unknown>={};
  const status=query.get("status");if(status)filter.status=status;
  if(resource==="submissions"&&query.get("kind"))filter.kind=query.get("kind");
  const model=resource==="submissions"?SupporterSubmission:resource==="news"?NewsRecord:resource==="contacts"?ContactSubmission:resource==="datasets"?SourceData:NewsletterSubscription;
  let find=model.find(filter).sort({createdAt:-1,_id:-1}).skip((page-1)*30).limit(30);
  if(resource==="submissions")find=find.populate("user","name email");
  const [records,total]=await Promise.all([find.lean(),model.countDocuments(filter)]);
  return NextResponse.json({records:records.map(record=>({...record,id:String(record._id),revision:record.revision||0,audioUrl:record.kind==="VOICE"?`/api/supporter/audio/${record._id}`:undefined})),page,total,pages:Math.ceil(total/30)},{headers:privateHeaders});
}catch(error){return fail(error);}}

const editSchema=z.object({resource:resourceSchema,id:z.string().refine(Types.ObjectId.isValid),revision:z.number().int().nonnegative(),changes:z.record(z.string(),z.unknown())});
export async function PATCH(request:Request){try{
  sameOrigin(request);const actor=await activeActor(roles),input=editSchema.parse(await request.json());
  const model=input.resource==="submissions"?SupporterSubmission:input.resource==="news"?NewsRecord:input.resource==="contacts"?ContactSubmission:input.resource==="datasets"?SourceData:NewsletterSubscription;
  const before=await model.findById(input.id).lean();if(!before)throw new ApiError(404,"Record not found.");
  let changes:Record<string,unknown>;
  if(input.resource==="submissions"){
    const parsed=z.object({status:z.enum(["SUBMITTED","APPROVED","REJECTED"]),adminNotes:z.string().max(2000),data:z.record(z.string(),z.unknown())}).parse(input.changes);
    const data=activitySchema.parse({kind:before.kind,data:parsed.data}).data;
    changes={...parsed,data};
  }else if(input.resource==="news"){
    changes={...z.object({title:z.string().trim().min(3).max(180),excerpt:z.string().trim().max(1500),content:z.array(z.string().max(10000)).max(30),sport:z.string().trim().min(2).max(60),category:z.enum(["news","breaking","analysis","opinion","transfers","grassroots"]),format:z.enum(["REPORT","GUIDE","OPINION"]),status:z.enum(["PUBLISHED","DRAFT","ARCHIVED"])}).parse(input.changes),editorialOverride:true,updatedBy:actor.sub};
    if(changes.status==="PUBLISHED" && (before.status==="DRAFT" || !before.publishedAt)) changes.publishedAt=new Date();
  }else if(input.resource==="contacts"){
    changes=z.object({status:z.enum(["PENDING","IN_PROGRESS","RESOLVED"]),adminNotes:z.string().max(2000)}).parse(input.changes);
  }else if(input.resource==="datasets"){
    changes=z.object({payload:z.union([z.record(z.string(),z.unknown()),z.array(z.unknown())]),editorialOverride:z.boolean()}).parse(input.changes);
    if(JSON.stringify(changes.payload).length>1000000)throw new ApiError(400,"Dataset is too large.");
  }else changes=z.object({status:z.enum(["SUBSCRIBED","UNSUBSCRIBED"])}).parse(input.changes);
  const oldFields=Object.fromEntries(Object.keys(changes).map(key=>[key,before[key]]));
  const record=await model.findOneAndUpdate({_id:input.id,$or:[{revision:input.revision},...(input.revision===0?[{revision:{$exists:false}}]:[])]},{$set:changes,$inc:{revision:1},$push:{changes:{actor:actor.sub,at:new Date(),before:oldFields,after:changes}}},{new:true,runValidators:true});
  if(!record)throw new ApiError(409,"Someone edited this record. Reload before saving.");
  if(input.resource==="submissions")await supporterState(String(before.user));
  return NextResponse.json({record},{headers:privateHeaders});
}catch(error){return fail(error);}}

export async function POST(request:Request){try{
  sameOrigin(request);const actor=await activeActor(roles);const body=await request.json();
  if(body.action==="create-news"){
    const changes=z.object({title:z.string().trim().min(3).max(180),excerpt:z.string().trim().min(20).max(1500),content:z.array(z.string().max(10000)).max(30),sport:z.string().trim().min(2).max(60),category:z.enum(["news","breaking","analysis","opinion","transfers","grassroots"]),format:z.enum(["REPORT","GUIDE","OPINION"]),status:z.enum(["PUBLISHED","DRAFT","ARCHIVED"])}).parse(body.changes);
    const externalId=`editorial-${randomUUID()}`;const record=await NewsRecord.create({...changes,externalId,source:"West Nile Sports newsroom",url:`/newswire/${externalId}`,publishedAt:changes.status==="PUBLISHED"?new Date():undefined,editorialOverride:true,updatedBy:actor.sub});
    return NextResponse.json({record},{status:201,headers:privateHeaders});
  }
  if(body.action!=="sync-news")throw new ApiError(400,"Unknown action.");
  const result=await getLocalNews(undefined,true);
  return NextResponse.json({count:result.items.length,health:result.health},{headers:privateHeaders});
}catch(error){return fail(error);}}
