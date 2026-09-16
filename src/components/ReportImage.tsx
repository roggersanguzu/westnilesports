"use client";
import Image from "next/image";
import {useState} from "react";
import SportSymbol from "./SportSymbol";

export default function ReportImage({src,sport,sizes}:{src:string;sport:string;sizes:string}) {
  const [failed,setFailed]=useState("");
  if(!src || failed===src) return <div className="report-image-unavailable"><SportSymbol sport={sport}/><span>{sport} reporting</span></div>;
  return <Image src={src} alt="" fill sizes={sizes} unoptimized={src.startsWith("https://")} referrerPolicy="no-referrer" onError={()=>setFailed(src)}/>;
}
