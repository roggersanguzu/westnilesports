import {NextResponse} from "next/server";
import {activeActor,fail,privateHeaders} from "@/lib/apiSupport";
import {SupporterSubmission} from "@/models/SupporterSubmission";
import {SupporterBadge} from "@/models/SupporterBadge";
import {NewsRecord} from "@/models/NewsRecord";
import {ContactSubmission} from "@/models/ContactSubmission";
import {NewsletterSubscription} from "@/models/NewsletterSubscription";
import {AnalyticsEvent} from "@/models/AnalyticsEvent";
import {ContentEntry} from "@/models/ContentEntry";
import {Article} from "@/models/Article";
export async function GET(){try{
  await activeActor(["ADMIN","SUPER_ADMIN"]);
  const since=new Date(Date.now()-30*86400000);
  const [activities,badges,news,contacts,subscribers,pageviews,pages,daily,content,articles]=await Promise.all([
    SupporterSubmission.aggregate([{$group:{_id:{kind:"$kind",status:"$status"},count:{$sum:1}}}]),
    SupporterBadge.countDocuments({active:true}),NewsRecord.countDocuments({status:"PUBLISHED"}),ContactSubmission.countDocuments({status:{$ne:"RESOLVED"}}),NewsletterSubscription.countDocuments({status:"SUBSCRIBED"}),AnalyticsEvent.countDocuments({occurredAt:{$gte:since}}),
    AnalyticsEvent.aggregate([{$match:{occurredAt:{$gte:since}}},{$group:{_id:"$path",views:{$sum:1}}},{$sort:{views:-1}},{$limit:15}]),
    SupporterSubmission.aggregate([{$match:{createdAt:{$gte:since}}},{$group:{_id:{$dateToString:{date:"$createdAt",format:"%Y-%m-%d",timezone:"Africa/Kampala"}},count:{$sum:1}}},{$sort:{_id:1}}]),
    ContentEntry.countDocuments(),Article.countDocuments({status:"PUBLISHED"}),
  ]);
  return NextResponse.json({activities,badges,news,contacts,subscribers,pageviews,pages,daily,content,articles,since:since.toISOString()},{headers:privateHeaders});
}catch(error){return fail(error);}}
