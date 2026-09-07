import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

export const metadata:Metadata={title:"Man Chocho source desk | West Nile Sports",description:"Links to Man Chocho on Facebook and regional football coverage from West Nile Sports."};
const page="https://www.facebook.com/man.chocho.2025/";
const references=["1057254986714208","1068374118935628","1060452049727835","1035764915529882","1060452096394497"];

export default function ManChochoPage(){
  return <main className="news-browser source-landing">
    <Link href="/">← West Nile Sports</Link>
    <header><span>REGIONAL FOOTBALL · SOURCE DESK</span><h1>Man Chocho</h1><p>Follow Man Chocho’s reporting directly on Facebook, and explore our coverage of West Nile and Northern Uganda.</p><a href={page} target="_blank" rel="noopener noreferrer">Open Man Chocho on Facebook <ArrowUpRight size={18}/></a></header>
    <nav className="news-filter-nav" aria-label="Related coverage"><Link href="/local">Regional news</Link><Link href="/local?q=Onduparaka">Onduparaka</Link><Link href="/local?q=Lia%20FC">Lia FC</Link><Link href="/local?q=Arua">Arua</Link><Link href="/local?q=Lira">Lira</Link><Link href="/latest?type=transfers">Transfer reports</Link><Link href="/competitions?league=west-nile-regional">Regional league</Link></nav>
    <h2>Facebook references</h2><p>These links were supplied to the newsroom. Post text, dates and photographs have not been retrieved or independently verified. Facebook may require you to sign in.</p>
    <div className="news-report-grid">{references.map((id,index)=><a href={`${page}photos/${id}/`} key={id} target="_blank" rel="noopener noreferrer"><span>Man Chocho · Facebook</span><h2>Photo post reference {index+1}</h2><footer>View the original post <ArrowUpRight size={18}/></footer></a>)}</div>
  </main>;
}
