import {NextResponse} from "next/server";
import {z} from "zod";
import {connectMongo} from "@/lib/mongodb";
import {NewsletterSubscription} from "@/models/NewsletterSubscription";
import {fail,sameOrigin} from "@/lib/apiSupport";
export async function POST(request:Request){try{
  sameOrigin(request);const {email}=z.object({email:z.email().max(254).transform(value=>value.toLowerCase())}).parse(await request.json());
  await connectMongo();await NewsletterSubscription.updateOne({email},{$set:{status:"SUBSCRIBED",consentedAt:new Date()},$setOnInsert:{email}},{upsert:true,runValidators:true});
  return NextResponse.json({ok:true},{status:201});
}catch(error){return fail(error);}}
