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

export async function GET(request:NextRequest){
  const id=request.nextUrl.searchParams.get("league")||"big-league";
  const view=request.nextUrl.searchParams.get("view")||"results";
  const competition=competitions.find(item=>item.id===id)||competitions[0];
  const common={competition,competitions:competitions.map(({sourceId,...item})=>({...item,available:Boolean(sourceId)})),source:{name:"Uganda Football",url:competition.sourceId?`${base}/tournament.php?t=${competition.sourceId}`:"",verificationUrl:competition.verificationUrl,attribution:"Published competition record"},refreshedAt:new Date().toISOString()};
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
      return{id:row.match(/score\.php\?s=(\d+)/i)?.[1]||`${competition.id}-${teams.join("-")}`,home:teams[0],away:teams[1],score:score||null,date:currentDate,status:score?"FINAL":"SCHEDULED",league:competition.name,sourceUrl:`${base}/${view==="fixtures"?"tournament_fixtures":"tournament_scores"}.php?t=${competition.sourceId}`};
    }).filter(Boolean).slice(0,40);
    return NextResponse.json({...common,status:"available",matches,rows:[]},{headers:{"Cache-Control":"public, s-maxage=900, stale-while-revalidate=3600"}});
  }catch{return NextResponse.json({...common,status:"temporarily-unavailable",matches:[],rows:[],message:"The source could not be reached. Previously published newsroom data remains authoritative."},{status:200});}
}
