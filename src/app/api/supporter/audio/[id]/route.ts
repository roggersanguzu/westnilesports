import {Types} from "mongoose";
import {activeActor,ApiError,fail,privateHeaders} from "@/lib/apiSupport";
import {SupporterSubmission} from "@/models/SupporterSubmission";
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){try{
  const actor=await activeActor(),{id}=await params;if(!Types.ObjectId.isValid(id))throw new ApiError(404,"Recording not found.");
  const entry=await SupporterSubmission.findOne({_id:id,kind:"VOICE",...(["ADMIN","SUPER_ADMIN"].includes(actor.role)?{}:{user:actor.sub})}).select("+audio");
  if(!entry?.audio)throw new ApiError(404,"Recording not found.");
  return new Response(new Uint8Array(entry.audio),{headers:{...privateHeaders,"Content-Type":entry.audioType,"Content-Length":String(entry.audio.length),"X-Content-Type-Options":"nosniff","Content-Disposition":"inline"}});
}catch(error){return fail(error);}}
