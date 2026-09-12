"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { newsHref } from "@/lib/newsLinks";
import { ArrowUpRight, Radio } from "lucide-react";

type Report = { id:string; title:string; source:string; sport:string; url:string; publishedAt:string; excerpt?:string; category?:string; tags?:string[];views?:number;format?:string };
const filters = ["all", "breaking", "analysis", "opinion", "transfers"];

export default function NewsBrowser({section, initialType="all", initialQuery="", sport=""}:{section:string;initialType?:string;initialQuery?:string;sport?:string}) {
  const [items,setItems] = useState<Report[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState(false);
  const [retry,setRetry] = useState(0);
  const [query,setQuery] = useState(initialQuery);
  const [limit,setLimit] = useState(16);
  const type=filters.includes(initialType)?initialType:"all";
  useEffect(()=>{
    const controller=new AbortController();
    Promise.allSettled([
      fetch(sport ? `/api/local-news?sport=${encodeURIComponent(sport)}` : "/api/local-news",{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}),
      fetch(`/api/articles?limit=50${sport?`&sport=${encodeURIComponent(sport)}`:""}${section==="trending"?"&sort=popular":""}`,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}),
    ]).then(([wire,newsroom])=>{
      if(controller.signal.aborted)return;
      const reports:Report[]=wire.status==="fulfilled"?wire.value.items||[]:[];
      const articles:Report[]=newsroom.status==="fulfilled"?(newsroom.value.articles||[]).map((article:{slug:string;title:string;sport:string;category:string;tags?:string[];publishedAt:string;views?:number})=>({id:article.slug,title:article.title,sport:article.sport,category:article.category,tags:article.tags,source:"West Nile Sports",url:`/stories/${article.slug}`,publishedAt:article.publishedAt,views:article.views||0})):[];
      setItems([...articles,...reports].filter((item,index,array)=>array.findIndex(other=>other.url===item.url)===index).sort((a,b)=>section==="trending"?(b.views||0)-(a.views||0):(Date.parse(b.publishedAt)||0)-(Date.parse(a.publishedAt)||0)));
      setError(wire.status==="rejected" || (wire.status==="fulfilled"&&!wire.value.health?.some((s:{status:string})=>s.status==="available")));
      setLoading(false);
    });
    return()=>controller.abort();
  },[retry,sport,section]);
  const visible=useMemo(()=>items.filter(item=>{
    const text=`${item.title} ${item.excerpt||""} ${item.sport} ${item.category||""} ${(item.tags||[]).join(" ")}`;
    if(section==="local"&&!/west nile|arua|lira|northern|onduparaka|lia fc|nebbi|moyo|yumbe|koboko|adjumani|maracha|pakwach|zombo|paidha|calvary|terego/i.test(text))return false;
    if(section==="grassroots"&&!/school|usssa|youth|grassroots|academy|u-?17|u-?20/i.test(text))return false;
    if(type==="transfers"&&item.category!=="transfers"&&!/transfer|signing|signs|signed|joins|contract|recruit/i.test(text))return false;
    if(["breaking","analysis","opinion"].includes(type)&&item.category!==type&&!new RegExp(`\\b${type}\\b`,"i").test(text))return false;
    return `${text} ${item.source}`.toLowerCase().includes(query.toLowerCase().trim());
  }),[items,section,type,query]);
  return <section className="news-browser">
    <nav className="news-filter-nav" aria-label="News categories">{filters.map(filter=><Link key={filter} aria-current={type===filter?"page":undefined} href={`/${section}?${new URLSearchParams({type:filter,...(sport?{sport}:{}),...(query?{q:query}:{})})}`}>{filter==="all"?"All reports":filter}</Link>)}</nav>
    <label className="news-search">Find a club, district or topic<input value={query} onChange={event=>{setQuery(event.target.value);setLimit(16);}} placeholder="Onduparaka, Lia FC, Arua, Lira…" type="search"/></label>
    <p>Read source summaries here on West Nile Sports. Transfer reports may include unconfirmed claims.</p>
    {loading?<div className="match-loader" role="status"><span className="match-loader-orbit" aria-hidden="true"><Radio/></span><b>Loading Uganda reporting…</b></div>:<>
      {error&&<p role="status">Some sources could not be reached. <button onClick={()=>{setLoading(true);setRetry(value=>value+1);}}>Retry sources</button></p>}
      <div className={`news-report-grid news-layout-${type} news-section-${section}`}>{visible.slice(0,limit).map(item=><a key={item.url} href={item.url.startsWith("/")?item.url:newsHref(item)}><span>{item.source} · {item.sport}</span><h2>{item.title}</h2>{item.format&&item.format!=="REPORT"&&<small className="report-label">{item.format==="GUIDE"?"NEWSROOM GUIDE":"EDITORIAL OPINION"}</small>}{type==="transfers"&&item.format!=="GUIDE"&&<small className="report-label">Transfer report ? confirmation varies by source</small>}<footer>{item.publishedAt&&!Number.isNaN(Date.parse(item.publishedAt))?<time dateTime={new Date(item.publishedAt).toISOString()}>{new Date(item.publishedAt).toLocaleDateString("en-UG",{day:"numeric",month:"short",year:"numeric"})}</time>:"Published report"}<ArrowUpRight size={18}/></footer></a>)}</div>
      {!visible.length&&<p role="status">No stored records match this search yet. Clear the search to browse this desk.</p>}
      <div className="match-pagination"><span>{Math.min(limit,visible.length)} of {visible.length} reports</span>{visible.length>limit&&<button onClick={()=>setLimit(value=>value+16)}>Show more</button>}</div>
    </>}
  </section>;
}
