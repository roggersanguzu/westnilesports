import {storedSource} from "@/lib/sourceData";
import {fail} from "@/lib/apiSupport";
import { NextRequest, NextResponse } from "next/server";

const competitions = [
  { id:"uganda-premier-league", name:"Uganda Premier League", tier:"First division", season:"2026/27", sourceId:"uftn0505", district:"Uganda", verificationUrl:"https://www.flashscore.com/football/uganda/premier-league/" },
  { id:"big-league", name:"FUFA Big League", tier:"Second division", season:"2025/26", sourceId:"uftn0360", district:"Uganda", verificationUrl:"https://www.fufa.co.ug/" },
  { id:"west-nile-regional", name:"West Nile Regional League", tier:"Third division", season:"2025/26", sourceId:"uftn0398", district:"West Nile", verificationUrl:"https://www.fufa.co.ug/" },
  { id:"west-nile-fourth", name:"West Nile Fourth Division", tier:"Fourth division", season:"2025/26", sourceId:"uftn0395", district:"West Nile", verificationUrl:"https://www.fufa.co.ug/" },
  { id:"arua-fifth", name:"Arua City Fifth Division", tier:"District fifth division", season:"2025/26", sourceId:"uftn0425", district:"Arua City", verificationUrl:"https://www.fufa.co.ug/" },
  { id:"maracha-fifth", name:"Maracha Fifth Division", tier:"District fifth division", season:"2025/26", sourceId:"uftn0431", district:"Maracha", verificationUrl:"https://www.fufa.co.ug/" },
  { id:"arua-district-fifth", name:"Arua District Fifth Division", tier:"District fifth division", season:"Current season", sourceId:"", district:"Arua District", verificationUrl:"https://www.fufa.co.ug/" },
  ...["Adjumani","Koboko","Madi-Okollo","Moyo","Nebbi","Obongi","Pakwach","Terego","Yumbe","Zombo"].map(district=>({id:`${district.toLowerCase()}-fifth`,name:`${district} Fifth Division`,tier:"District fifth division",season:"Current season",district,sourceId:"",verificationUrl:"https://www.fufa.co.ug/"})),
];
const base="https://www.ugandafootball.com";
const text=(html:string)=>html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&#39;|&apos;/gi,"'").replace(/\s+/g," ").trim();
// The publisher has a few historic tables with opening <tr> tags where a closing
// tag should be. Stopping at either boundary keeps the following match intact.
const rows=(html:string)=>[...html.matchAll(/<tr[^>]*>([\s\S]*?)(?=<tr[^>]*>|<\/tr>)/gi)].map(match=>match[1]);
const cells=(row:string)=>[...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(match=>text(match[1]));
async function page(path:string){const response=await fetch(`${base}/${path}`,{next:{revalidate:900},signal:AbortSignal.timeout(9000),headers:{"user-agent":"WestNileSports/1.0 attributed competition reader"}});if(!response.ok)throw new Error(`Source HTTP ${response.status}`);return response.text();}
const monthIndex:Record<string,number>={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
function kickoff(dateLabel:string,venueText:string){const date=dateLabel.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3})\s+(\d{2,4})/);const time=venueText.match(/\b(\d{1,2}):(\d{2})\b/);if(!date)return null;const year=Number(date[3])<100?2000+Number(date[3]):Number(date[3]);const hour=time?Number(time[1]):15;const minute=time?Number(time[2]):0;return new Date(Date.UTC(year,monthIndex[date[2].toLowerCase()]??0,Number(date[1]),hour-3,minute));}

async function sourceGET(request:NextRequest){
  const id=request.nextUrl.searchParams.get("league")||"big-league";
  const view=request.nextUrl.searchParams.get("view")||"results";
  const competition=competitions.find(item=>item.id===id)||competitions[0];
  const officialUrl=competition.id==="big-league"?"https://fufa.co.ug/league-tables/?league=fufa-big-league":competition.id==="uganda-premier-league"?"https://www.kccafc.co.ug/fixtures/table":"https://www.fufa.co.ug/";
  const common={competition,competitions:competitions.map(({sourceId,...item})=>({...item,available:Boolean(sourceId)})),source:{name:"Uganda Football",url:competition.sourceId?`${base}/tournament.php?t=${competition.sourceId}`:"",officialUrl,verificationUrl:competition.verificationUrl,attribution:"Published competition record cross-checked with official Uganda football sources"},refreshedAt:new Date().toISOString()};
  if(!competition.sourceId)return NextResponse.json({...common,status:"newsroom-managed",matches:[],rows:[],message:`${competition.district} competition data has not been published by the monitored source. A West Nile Sports editor can add verified fixtures and results.`});
  try{
    if(view==="standings"){
      const html=await page(`tournament_stats.php?t=${competition.sourceId}`);
      const table=rows(html).map(cells).filter(row=>row.length>=10&&/^\d+$/.test(row[0])&&row[2]).map(row=>({position:row[0],team:row[2].replace(/\*+$/,""),played:row[4],won:row[5],drawn:row[6],lost:row[7],difference:row[10],points:row[11]?.replace(/\*/g,"")})).filter(row=>row.points);
      return NextResponse.json({...common,status:"available",rows:table,matches:[]},{headers:{"Cache-Control":"public, s-maxage=900, stale-while-revalidate=3600"}});
    }
    const html=await page(`${view==="fixtures"?"tournament_fixtures":"tournament_scores"}.php?t=${competition.sourceId}`);
    let currentDate="";
    const matches=rows(html).map(row=>{
      const headingDate=text(row.match(/<td[^>]*class=["'][^"']*matchesy[^"']*["'][^>]*>[\s\S]*?<b>([\s\S]*?)<\/b>/i)?.[1]||"");
      if(headingDate){currentDate=headingDate;return null;}
      const teams=[...row.matchAll(/team_(?:scores|fixtures)\.php[^>]*>([\s\S]*?)<\/a>/gi)].map(match=>text(match[1]));
      const score=text(row.match(/score\.php[^>]*>([\s\S]*?)<\/a>/i)?.[1]||"");
      if(teams.length<2)return null;
      const venueText=text(row.match(/<td[^>]*class=["'][^"']*venue[^"']*["'][^>]*>([\s\S]*?)<\/td>/i)?.[1]||"");
      const startsAt=kickoff(currentDate,venueText);const now=Date.now();const status=score?"FINAL":startsAt&&startsAt.getTime()>now?"UPCOMING":startsAt?"RESULT PENDING":"SCHEDULED";
      const clock=venueText.match(/\b\d{1,2}:\d{2}\b/)?.[0]||"";const venue=venueText.replace(/\b\d{1,2}:\d{2}\b\s*,?/,"").trim();
      return{id:row.match(/(?:score\.php\?s=|fixture\.php\?f=)(\d+)/i)?.[1]||`${competition.id}-${teams.join("-")}-${currentDate}`,home:teams[0],away:teams[1],score:score||null,date:currentDate,startsAt:startsAt?.toISOString()||null,clock,venue,status,league:competition.name,sourceUrl:`${base}/${view==="fixtures"?"tournament_fixtures":"tournament_scores"}.php?t=${competition.sourceId}`};
    }).filter(match=>match!==null).sort((a,b)=>view==="fixtures"?(Date.parse(a.startsAt||"")||0)-(Date.parse(b.startsAt||"")||0):(Date.parse(b.startsAt||"")||0)-(Date.parse(a.startsAt||"")||0)).slice(0,40);
    return NextResponse.json({...common,status:"available",matches,rows:[]},{headers:{"Cache-Control":"public, s-maxage=900, stale-while-revalidate=3600"}});
  }catch{return NextResponse.json({...common,status:"temporarily-unavailable",matches:[],rows:[],message:"The source could not be reached. Previously published newsroom data remains authoritative."},{status:200});}
}

export async function GET(request:NextRequest){try{
 const league=competitions.find(item=>item.id===(request.nextUrl.searchParams.get("league")||"big-league"))?.id||"big-league";
 const rawView=request.nextUrl.searchParams.get("view")||"results",view=["fixtures","results","standings"].includes(rawView)?rawView:"results";
 const url=new URL(request.url);url.searchParams.set("league",league);url.searchParams.set("view",view);
 const data=await storedSource(`football:${league}:${view}`,async()=>{const response=await sourceGET(new NextRequest(url));return response.json();},value=>value.status!=="temporarily-unavailable");
 return NextResponse.json(data,{headers:{"Cache-Control":"no-store"}});
}catch(error){return fail(error);}}
