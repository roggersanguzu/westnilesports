import "server-only";
import {connectMongo} from "@/lib/mongodb";
import {SourceData} from "@/models/SourceData";
export async function storedSource<T>(key:string,load:()=>Promise<T>,valid:(value:T)=>boolean=()=>true):Promise<T>{
  await connectMongo();const existing=await SourceData.findOne({key}).lean();
  if(existing&&(existing.editorialOverride||Date.now()-new Date(existing.fetchedAt).getTime()<900000))return existing.payload as T;
  try{const payload=await load();if(!valid(payload)){if(existing)return existing.payload as T;return payload;}
    // Conditional update prevents a concurrent newsroom edit from being overwritten.
    if(existing){await SourceData.updateOne({_id:existing._id,editorialOverride:{$ne:true},revision:existing.revision||0},{$set:{payload,fetchedAt:new Date()}});const current=await SourceData.findById(existing._id).lean();return (current?.payload||payload) as T;}
    await SourceData.updateOne({key},{$setOnInsert:{key,payload,fetchedAt:new Date(),editorialOverride:false,revision:0}},{upsert:true});return payload;
  }catch(error){if(existing)return existing.payload as T;throw error;}
}
