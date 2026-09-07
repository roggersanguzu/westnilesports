import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/permissions";
import { connectMongo } from "@/lib/mongodb";
import { Match } from "@/models/Match";
import { AuditLog } from "@/models/AuditLog";

const roles=["SUPER_ADMIN","ADMIN","CONTRIBUTOR"];
const statuses=["SCHEDULED","LIVE","BREAK","FINAL","POSTPONED","CANCELLED"] as const;
const optionalScore=z.union([z.number().int().min(0).max(99),z.null()]).optional();
const createSchema=z.object({sport:z.string().min(2).max(40),competition:z.string().min(2).max(120),season:z.string().max(30).optional(),homeTeam:z.string().min(2).max(100),awayTeam:z.string().min(2).max(100),homeScore:optionalScore,awayScore:optionalScore,status:z.enum(statuses),clock:z.string().max(20).optional(),startsAt:z.coerce.date(),venue:z.string().max(140).optional()});
const updateSchema=z.object({id:z.string().min(1),status:z.enum(statuses),homeScore:optionalScore,awayScore:optionalScore,clock:z.string().max(20).optional()});

export async function GET(){
  const actor=await requireRoles(roles); if(!actor)return NextResponse.json({error:"Forbidden"},{status:403});
  try{await connectMongo();const matches=await Match.find({"source.name":"West Nile Sports newsroom"}).sort({startsAt:-1}).limit(80).lean();return NextResponse.json({matches:matches.map((match)=>({...match,id:match._id.toString(),_id:undefined}))});}
  catch{return NextResponse.json({matches:[],error:"Database unavailable"},{status:503});}
}

export async function POST(request:Request){
  const actor=await requireRoles(roles); if(!actor)return NextResponse.json({error:"Forbidden"},{status:403});
  const parsed=createSchema.safeParse(await request.json()); if(!parsed.success)return NextResponse.json({error:"Check the match information",issues:parsed.error.flatten()},{status:400});
  try{await connectMongo();const match=await Match.create({...parsed.data,source:{name:"West Nile Sports newsroom",verified:true}});await AuditLog.create({actor:actor.sub,action:"MATCH_CREATED",targetType:"Match",targetId:match._id.toString(),metadata:{competition:match.competition,status:match.status}});return NextResponse.json({match},{status:201});}
  catch{return NextResponse.json({error:"Match could not be saved"},{status:503});}
}

export async function PATCH(request:Request){
  const actor=await requireRoles(roles); if(!actor)return NextResponse.json({error:"Forbidden"},{status:403});
  const parsed=updateSchema.safeParse(await request.json()); if(!parsed.success)return NextResponse.json({error:"Check the status update"},{status:400});
  const {id,...changes}=parsed.data;
  try{await connectMongo();const match=await Match.findByIdAndUpdate(id,{$set:changes},{new:true,runValidators:true});if(!match)return NextResponse.json({error:"Match not found"},{status:404});await AuditLog.create({actor:actor.sub,action:"MATCH_STATUS_UPDATED",targetType:"Match",targetId:id,metadata:changes});return NextResponse.json({match});}
  catch{return NextResponse.json({error:"Match update failed"},{status:503});}
}
