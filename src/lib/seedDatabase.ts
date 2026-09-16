import "server-only";
import {connectMongo} from "@/lib/mongodb";
import {ContentEntry} from "@/models/ContentEntry";
import {NewsRecord} from "@/models/NewsRecord";
import {communitySeeds,guideSeeds} from "@/lib/seedData";
import defaults from "@/lib/editorialSeedData.json";

export async function seedDatabase(){
  await connectMongo();
  const now=new Date();
  const title=(slug:string)=>slug.replaceAll("-"," ").replace(/\b\w/g,c=>c.toUpperCase());
  const entries:Record<string,unknown>[]=[...communitySeeds,
    {kind:"HOMEPAGE",slug:"home-hero",title:"Where our game belongs.",eyebrow:"THE HOME OF WEST NILE SPORT",summary:"Follow the clubs, athletes and communities carrying West Nile from district grounds into Uganda's national competitions.",image:{url:"/images/uganda/uganda-football-lineup.webp"},related:[{label:"Explore competitions",href:"/competitions"}],status:"PUBLISHED"},
    ...Object.entries(defaults.copy).map(([slug,[eyebrow,title,summary]])=>({kind:"SECTION",slug,eyebrow,title,summary,content:(defaults.policy as Record<string,string[]>)[slug]||[],status:"PUBLISHED"})),
    ...Object.entries(defaults.sportData).map(([slug,item])=>({kind:"SPORT",slug,title:title(slug),summary:item.description,image:{url:item.image},facts:item.competitions,related:item.stories.map((label,i)=>({label,href:`/latest?sport=${title(slug)}&type=${["all","analysis","transfers"][i%3]}`})),status:"PUBLISHED"})),
    ...Object.entries(defaults.competitionData).map(([slug,item])=>({kind:"COMPETITION",slug,title:item.title,summary:item.summary,eyebrow:item.scope,image:{url:item.image},facts:item.facts,related:item.focus.map(label=>({label,href:`/latest?q=${encodeURIComponent(item.title)}`})),status:"PUBLISHED"})),
    ...Object.entries(defaults.venueGuides).map(([slug,item])=>({kind:"VENUE",slug,title:item.title,eyebrow:item.label,summary:item.intro,facts:item.steps.map(step=>step[0]),content:item.steps.map(step=>step[1]),status:"PUBLISHED"})),
    ...Object.entries(defaults.storyData).map(([slug,item])=>({kind:"STORY",slug,title:item.title,summary:item.summary,eyebrow:item.category,image:{url:item.image},content:item.paragraphs,status:"DRAFT"})),
  ];
  for(const entry of entries)await ContentEntry.updateOne({kind:entry.kind,slug:entry.slug},{$setOnInsert:{...entry,revision:0,...(entry.status==="PUBLISHED"?{publishedAt:now}:{})}},{upsert:true,runValidators:true});
  for(const guide of guideSeeds)await NewsRecord.updateOne({externalId:guide.id},{$setOnInsert:{externalId:guide.id,source:"West Nile Sports editorial desk",sport:"Football",title:guide.title,excerpt:guide.excerpt,content:guide.content,url:`/newswire/${guide.id}`,publishedAt:now,category:guide.category,format:guide.format||"GUIDE",status:"PUBLISHED",editorialOverride:true,revision:0}},{upsert:true,runValidators:true});
  return {contentDefinitions:entries.length,editorialGuides:guideSeeds.length};
}
