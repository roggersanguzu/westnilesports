import { NextResponse } from "next/server";

type NewsItem = { source:string;sport:string;title:string;excerpt:string;url:string;publishedAt:string };

const clean=(value:string)=>value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/<[^>]+>/g," ").replace(/&amp;/gi,"&").replace(/&#39;|&apos;/gi,"'").replace(/&quot;/gi,'"').replace(/\s+/g," ").trim();
const tag=(item:string,name:string)=>clean(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`,"i"))?.[1]||"");
const sources=[
  {source:"FUFA",sport:"Uganda football",url:"https://www.fufa.co.ug/feed/",type:"rss"},
  {source:"Kawowo Sports",sport:"Uganda sport",url:"https://kawowo.com/feed/",type:"rss"},
  {source:"KCCA FC",sport:"Club football",url:"https://www.kccafc.co.ug/news",type:"page"},
] as const;

export async function GET(){
  const checkedAt=new Date().toISOString();
  const settled=await Promise.allSettled(sources.map(async source=>{
    const started=Date.now();const response=await fetch(source.url,{next:{revalidate:900},signal:AbortSignal.timeout(9000),headers:{"user-agent":"WestNileSports/1.0 attributed news reader"}});if(!response.ok)throw new Error(`HTTP ${response.status}`);const body=await response.text();
    const items:NewsItem[]=source.type==="rss"?[...body.matchAll(/<item[^>]*>([\s\S]*?)<\/item>/gi)].slice(0,10).map(match=>({source:source.source,sport:source.sport,title:tag(match[1],"title"),excerpt:tag(match[1],"description").slice(0,300),url:tag(match[1],"link"),publishedAt:tag(match[1],"pubDate")})).filter(item=>item.title&&item.url):[...body.matchAll(/<a[^>]+href=["']([^"']*\/news\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map(match=>({source:source.source,sport:source.sport,title:clean(match[2]),excerpt:"Official club update from KCCA FC.",url:new URL(match[1],source.url).toString(),publishedAt:""})).filter((item,index,array)=>item.title.length>12&&array.findIndex(other=>other.url===item.url)===index).slice(0,10);
    return{source,items,responseMs:Date.now()-started};
  }));
  const health=settled.map((result,index)=>result.status==="fulfilled"?{source:result.value.source.source,sport:result.value.source.sport,status:"available",items:result.value.items.length,responseMs:result.value.responseMs}:{source:sources[index].source,sport:sources[index].sport,status:"unavailable",items:0});
  const items:NewsItem[]=[];
  settled.forEach(result=>{if(result.status==="fulfilled")items.push(...result.value.items)});
  items.sort((a,b)=>(Date.parse(b.publishedAt)||0)-(Date.parse(a.publishedAt)||0));
  return NextResponse.json({items:items.slice(0,24),health,checkedAt,mode:"uganda-local-priority"},{headers:{"Cache-Control":"public, s-maxage=900, stale-while-revalidate=3600"}});
}
