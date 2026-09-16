import "server-only";
import {connectMongo} from "@/lib/mongodb";
import {NewsRecord} from "@/models/NewsRecord";
import {NewsSyncState} from "@/models/NewsSyncState";
import type {LocalNewsItem} from "@/lib/localNews";

export function classifyNews(item:Pick<LocalNewsItem,"title"|"sport">){
  const text=`${item.title} ${item.sport}`;
  if(/\bopinion\b|commentary/i.test(text))return "opinion";
  if(/\banalysis\b|explainer|explained/i.test(text))return "analysis";
  if(/\bbreaking\b/i.test(text))return "breaking";
  if(/transfer|signing|signs|signed|joins|contract|recruit/i.test(text))return "transfers";
  if(/school|grassroots|usssa|academy|youth/i.test(text))return "grassroots";
  return "news";
}
export function archiveItem(row:Record<string,unknown>):LocalNewsItem{
  return {image:String(row.image||""),id:String(row.externalId),source:String(row.source),sport:String(row.sport),title:String(row.title),excerpt:String(row.excerpt||""),url:String(row.url),publishedAt:row.publishedAt?new Date(String(row.publishedAt)).toISOString():"",category:String(row.category),format:String(row.format),content:Array.isArray(row.content)?row.content.map(String):[],views:Number(row.views||0)};
}
export async function archivedNews(sport?:string){
  await connectMongo();
  const filter:Record<string,unknown>={status:"PUBLISHED"};
  if(sport)filter.sport=sport==="Football"?/football/i:new RegExp(`^${sport.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}$`,"i");
  const rows=await NewsRecord.find(filter).sort({publishedAt:-1,createdAt:-1,_id:-1}).limit(500).lean();
  return rows.map(row=>archiveItem(row));
}
export async function getArchivedNewsItem(id:string){await connectMongo();const item=await NewsRecord.findOne({externalId:id,status:"PUBLISHED"}).lean();return item?archiveItem(item):null;}

type FeedPayload={items:LocalNewsItem[];health:{source:string;sport:string;status:string;items:number}[];checkedAt:string};
export async function archiveFeed(sport:string|undefined,fetcher:()=>Promise<FeedPayload>,force=false){
  await connectMongo();const scope=sport||"all",now=new Date();
  await NewsSyncState.updateOne({scope},{$setOnInsert:{scope,lockUntil:new Date(0)}},{upsert:true});
  const state=await NewsSyncState.findOne({scope}).lean();
  if(force||!state?.checkedAt||Date.now()-new Date(state.checkedAt).getTime()>900000){
    const lock=await NewsSyncState.findOneAndUpdate({scope,lockUntil:{$lt:now}},{$set:{lockUntil:new Date(Date.now()+60000)}},{new:true});
    if(lock){try{
      const payload=await fetcher();
      if(payload.items.length)await NewsRecord.bulkWrite(payload.items.map(item=>({updateOne:{filter:{externalId:item.id},update:{$setOnInsert:{externalId:item.id,source:item.source,sport:item.sport,title:item.title,excerpt:item.excerpt.split(/\s+/).slice(0,25).join(" "),url:item.url,publishedAt:Number.isNaN(Date.parse(item.publishedAt))?null:new Date(item.publishedAt),category:classifyNews(item),format:"REPORT",status:"PUBLISHED",editorialOverride:false,revision:0}},upsert:true}})),{ordered:false});
      const withImages=payload.items.filter(item=>item.image);
      if(withImages.length)await NewsRecord.bulkWrite(withImages.map(item=>({updateOne:{filter:{externalId:item.id,editorialOverride:{$ne:true}},update:{$set:{image:item.image}}}})),{ordered:false});
      await NewsSyncState.updateOne({scope},{$set:{checkedAt:new Date(payload.checkedAt),health:payload.health}});
    }finally{await NewsSyncState.updateOne({scope},{$set:{lockUntil:new Date(0)}});}}
  }
  const current=await NewsSyncState.findOne({scope}).lean();
  return {items:await archivedNews(sport),health:current?.health||[],checkedAt:current?.checkedAt?.toISOString()||now.toISOString(),mode:"database-archive"};
}
