"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
export default function PageAnalytics(){const path=usePathname();useEffect(()=>{
  if(!path||/^\/(api|admin|superadmin|contributor|login|join|account)(\/|$)/.test(path))return;
  const timer=setTimeout(()=>{fetch("/api/analytics",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({eventId:crypto.randomUUID(),path}),keepalive:true}).catch(()=>{});},300);
  return()=>clearTimeout(timer);
},[path]);return null;}
