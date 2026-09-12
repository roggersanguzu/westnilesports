import {NextResponse} from "next/server";
import {z} from "zod";
import {connectMongo} from "@/lib/mongodb";
import {ContentEntry} from "@/models/ContentEntry";
import {activeActor,ApiError,fail,privateHeaders,sameOrigin} from "@/lib/apiSupport";
const pathOrUrl=z.string().refine(value=>/^\/(?!\/)/.test(value)||/^https?:\/\//.test(value),"Use an internal path or HTTP(S) URL");
const schema=z.object({kind:z.enum(["HOMEPAGE","SECTION","SPORT","COMPETITION","TEAM","VENUE","FEATURE","BADGE","STORY"]),slug:z.string().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),title:z.string().min(2).max(180),eyebrow:z.string().max(100).optional(),summary:z.string().min(20).max(500),content:z.array(z.string().min(1).max(10000)).max(50).default([]),image:z.object({url:pathOrUrl,publicId:z.string().optional(),alt:z.string().optional(),credit:z.string().optional(),license:z.string().optional()}).optional(),facts:z.array(z.string().max(500)).max(100).default([]),related:z.array(z.object({label:z.string().max(180),href:pathOrUrl})).max(50).default([]),status:z.enum(["DRAFT","PUBLISHED","ARCHIVED"]).default("DRAFT"),revision:z.number().int().nonnegative().optional()});
export async function GET(request:Request){try{
 const query=new URL(request.url).searchParams,managed=query.get("manage")==="1";
 if(managed)await activeActor(["ADMIN","SUPER_ADMIN"]);else await connectMongo();
 const filter:Record<string,unknown>=managed?{}:{status:"PUBLISHED"};if(query.get("kind"))filter.kind=query.get("kind")!.toUpperCase();if(query.get("slug"))filter.slug=query.get("slug");
 const entries=await ContentEntry.find(filter).select(managed?"":"-changes -updatedBy").sort(managed?{updatedAt:-1,_id:-1}:{publishedAt:-1,createdAt:-1,_id:-1}).limit(300).lean();return NextResponse.json({entries},{headers:managed?privateHeaders:{"Cache-Control":"no-store"}});
}catch(error){return fail(error);}}
export async function POST(request:Request){try{
 sameOrigin(request);const actor=await activeActor(["ADMIN","SUPER_ADMIN","CONTRIBUTOR"]);const input=schema.parse(await request.json());
 if(actor.role==="CONTRIBUTOR"&&input.status!=="DRAFT")throw new ApiError(403,"Only admins may publish or archive content.");
 if(input.kind==="FEATURE"&&!["following","hot-takes","predictions","referee-ratings","voice","badges"].includes(input.slug))throw new ApiError(400,"Choose one of the six supported feature slugs.");
 if(input.kind==="BADGE"&&(!["FOLLOWING","HOT_TAKE","PREDICTION","REFEREE","VOICE"].includes(input.facts[0])||!/^\d+$/.test(input.facts[1])||Number(input.facts[1])<1||Number(input.facts[1])>1000))throw new ApiError(400,"Badge facts must contain an activity kind and a threshold from 1 to 1000.");
 const before=await ContentEntry.findOne({kind:input.kind,slug:input.slug}).lean();
 if(before&&actor.role==="CONTRIBUTOR"&&(String(before.updatedBy)!==actor.sub||before.status!=="DRAFT"))throw new ApiError(403,"You can only update your own drafts.");
 const {revision,...fields}=input;const changes={...fields,image:fields.image||{},updatedBy:actor.sub,...(input.status==="PUBLISHED"&&!before?.publishedAt?{publishedAt:new Date()}:{})};
 if(!before){const entry=await ContentEntry.create({...changes,revision:0});return NextResponse.json({entry},{status:201});}
 if(revision===undefined)throw new ApiError(409,"Load the existing record before editing it.");
 const entry=await ContentEntry.findOneAndUpdate({_id:before._id,$or:[{revision},...(revision===0?[{revision:{$exists:false}}]:[])]},{$set:changes,$inc:{revision:1},$push:{changes:{actor:actor.sub,at:new Date(),before:{title:before.title,summary:before.summary,status:before.status,content:before.content,facts:before.facts},after:fields}}},{new:true,runValidators:true});
 if(!entry)throw new ApiError(409,"This record changed. Reload before saving.");return NextResponse.json({entry});
}catch(error){return fail(error);}}
