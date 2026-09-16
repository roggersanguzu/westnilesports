import Link from "next/link";
import Image from "next/image";
export default function PublicNav({active=""}:{active?:string}) {
  return <nav className="public-nav" aria-label="Main navigation">
    <Link className="public-brand" href="/" aria-label="West Nile Sports home"><Image priority unoptimized src="/images/official-logo-source.png" alt="West Nile Sports" width={100} height={66}/></Link>
    <div className="public-nav-links">{[["latest","Latest"],["competitions","Leagues"],["scores","Match centre"],["sports","Sports"],["clubs","Clubs"],["fan-zone","Fan zone"]].map(([slug,label])=><Link key={slug} href={`/${slug}`} aria-current={slug===active?"page":undefined}>{label}</Link>)}</div>
    <div id="preference-slot" aria-label="Display preferences"/>
  </nav>;
}
