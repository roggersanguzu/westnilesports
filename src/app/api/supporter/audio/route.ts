import {NextResponse} from "next/server";
import {activeActor,ApiError,fail,privateHeaders,sameOrigin} from "@/lib/apiSupport";
import {activitySchema,requestIdSchema} from "@/lib/supporterSchema";
import {SupporterSubmission} from "@/models/SupporterSubmission";
export async function POST(request:Request){try{
  sameOrigin(request);const actor=await activeActor();
  if(Number(request.headers.get("content-length"))>2*1024*1024+8192)throw new ApiError(413,"Audio must be smaller than 2 MB.");
  const form=await request.formData(),file=form.get("file");
  if(!(file instanceof File)||!file.size||file.size>2*1024*1024)throw new ApiError(400,"Choose a recording of up to 2 MB.");
  const requestId=requestIdSchema.parse(form.get("requestId"));
  const data=activitySchema.parse({kind:"VOICE",data:{caption:String(form.get("caption")||""),duration:Number(form.get("duration")),bytes:file.size}}).data;
  const audio=Buffer.from(await file.arrayBuffer());
  const isWebm=audio.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]));
  const isMp4=audio.subarray(4,8).toString()==="ftyp";
  if(!isWebm&&!isMp4)throw new ApiError(400,"Use a WebM or MP4 microphone recording.");
  const entry=await SupporterSubmission.findOneAndUpdate({user:actor.sub,requestId},{$setOnInsert:{user:actor.sub,requestId,kind:"VOICE",data,audio,audioType:isWebm?"audio/webm":"audio/mp4"}},{upsert:true,new:true,runValidators:true});
  return NextResponse.json({id:String(entry._id),audioUrl:`/api/supporter/audio/${entry._id}`},{status:201,headers:privateHeaders});
}catch(error){return fail(error);}}
