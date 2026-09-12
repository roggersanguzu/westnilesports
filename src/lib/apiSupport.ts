import "server-only";
import {NextResponse} from "next/server";
import {z} from "zod";
import {readSession} from "@/lib/auth";
import {connectMongo} from "@/lib/mongodb";
import {User} from "@/models/User";
export class ApiError extends Error {constructor(public status:number,message:string){super(message);}}
export async function activeActor(roles?:string[]){
  const session=await readSession();if(!session)throw new ApiError(401,"Sign in to save and view your account activity.");
  await connectMongo();
  const account=await User.findById(session.sub).select("name email role status").lean();
  if(!account||account.status!=="ACTIVE"||roles&&!roles.includes(account.role))throw new ApiError(403,"You do not have access to this action.");
  return {...session,role:String(account.role),name:String(account.name)};
}
export function fail(error:unknown){
  if(error instanceof ApiError)return NextResponse.json({error:error.message},{status:error.status});
  if(error instanceof z.ZodError)return NextResponse.json({error:"Please check the submitted fields.",fields:error.flatten().fieldErrors},{status:400});
  if(error instanceof SyntaxError)return NextResponse.json({error:"Invalid request body."},{status:400});
  return NextResponse.json({error:"Database operation failed. Please retry; no successful save has been confirmed."},{status:503});
}
export function sameOrigin(request:Request){const origin=request.headers.get("origin");if(origin&&origin!==new URL(request.url).origin)throw new ApiError(403,"Cross-site submissions are not accepted.");}
export const privateHeaders={"Cache-Control":"private, no-store"};
