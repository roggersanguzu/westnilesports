import "server-only";
import {Types} from "mongoose";
import {SupporterSubmission} from "@/models/SupporterSubmission";
import {SupporterBadge} from "@/models/SupporterBadge";
import {ContentEntry} from "@/models/ContentEntry";
import {notebookDefaults} from "@/lib/supporterSchema";
import {connectMongo} from "@/lib/mongodb";

export async function supporterState(userId:string){
  await connectMongo();
  const user=new Types.ObjectId(userId);
  const [latest,counts,definitions,features,history]=await Promise.all([
    SupporterSubmission.aggregate([{$match:{user}},{$sort:{createdAt:-1,_id:-1}},{$group:{_id:"$kind",data:{$first:"$data"}}}]),
    SupporterSubmission.aggregate([{$match:{user,status:{$ne:"REJECTED"}}},{$group:{_id:"$kind",count:{$sum:1}}}]),
    ContentEntry.find({kind:"BADGE",status:"PUBLISHED"}).lean(),
    ContentEntry.find({kind:"FEATURE",status:"PUBLISHED"}).lean(),
    SupporterSubmission.find({user}).select("-changes").sort({createdAt:-1,_id:-1}).limit(30).lean(),
  ]);
  const book={...notebookDefaults};
  for(const row of latest){for(const [key,value] of Object.entries(row.data||{})){if(key in book)(book as Record<string,unknown>)[key]=key==="teams"?value:String(value);}}
  const countMap=new Map<string,number>(counts.map(row=>[String(row._id),Number(row.count)]));
  const following=await SupporterSubmission.findOne({user,kind:"FOLLOWING",status:{$ne:"REJECTED"}}).sort({createdAt:-1}).select("data").lean();
  countMap.set("FOLLOWING",following?.data?.teams?.length||0);
  const badges=[];
  for(const definition of definitions){
    const kind=definition.facts?.[0]||"FOLLOWING",minimum=Math.max(1,Number(definition.facts?.[1])||1);
    const progress=countMap.get(kind)||0,active=progress>=minimum;
    const existing=await SupporterBadge.findOne({user,slug:definition.slug}).lean();
    const badge=await SupporterBadge.findOneAndUpdate({user,slug:definition.slug},{$set:{active,progress,...(active&&!existing?.awardedAt?{awardedAt:new Date()}: {})}},{upsert:true,new:true});
    badges.push({slug:definition.slug,title:definition.title,description:definition.summary,kind,minimum,progress,active,awardedAt:badge.awardedAt||null});
  }
  return {book,badges,features:features.map(entry=>({slug:entry.slug,title:entry.title,label:entry.eyebrow,intro:entry.summary,content:entry.content,facts:entry.facts})),history:history.map(entry=>({...entry,id:String(entry._id),audioUrl:entry.kind==="VOICE"?`/api/supporter/audio/${entry._id}`:undefined}))};
}
