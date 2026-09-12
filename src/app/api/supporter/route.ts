import {NextResponse} from "next/server";
import {activeActor,ApiError,fail,privateHeaders,sameOrigin} from "@/lib/apiSupport";
import {activitySchema,requestIdSchema} from "@/lib/supporterSchema";
import {supporterState} from "@/lib/supporterStore";
import {SupporterSubmission} from "@/models/SupporterSubmission";

export async function GET(){try{const actor=await activeActor();return NextResponse.json(await supporterState(actor.sub),{headers:privateHeaders});}catch(error){return fail(error);}}
export async function POST(request:Request){try{
  sameOrigin(request);const actor=await activeActor();
  const raw=await request.json(),requestId=requestIdSchema.parse(raw.requestId),input=activitySchema.parse(raw);
  if(input.kind==="VOICE")throw new ApiError(400,"Use the audio upload action to submit a voice recording.");
  const submission=await SupporterSubmission.findOneAndUpdate({user:actor.sub,requestId},{$setOnInsert:{user:actor.sub,requestId,...input}},{upsert:true,new:true,runValidators:true});
  return NextResponse.json({id:String(submission._id),...await supporterState(actor.sub)},{status:201,headers:privateHeaders});
}catch(error){return fail(error);}}
