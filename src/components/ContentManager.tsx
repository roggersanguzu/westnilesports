"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Link2, LoaderCircle, UploadCloud, X } from "lucide-react";

type Signature = { timestamp:number;folder:string;signature:string;cloudName:string;apiKey:string;error?:string };

export default function ContentManager() {
  type Entry={_id:string;kind:string;slug:string;title:string;eyebrow?:string;summary:string;content?:string[];facts?:string[];related?:{label:string;href:string}[];image?:{url?:string;alt?:string;credit?:string;license?:string;publicId?:string};status:string;revision?:number};
  const [entries,setEntries]=useState<Entry[]>([]),[selected,setSelected]=useState<Entry|null>(null),[detail,setDetail]=useState("");
  const load=()=>fetch("/api/content?manage=1",{cache:"no-store"}).then(async response=>{const data=await response.json();if(response.ok)setEntries(data.entries||[]);});
  useEffect(()=>{void load();},[]);
  const [state,setState]=useState("");
  const [imageUrl,setImageUrl]=useState("");
  const [uploadState,setUploadState]=useState("");
  const fileInput=useRef<HTMLInputElement>(null);

  async function uploadFile(file:File) {
    setUploadState("uploading");
    const signatureResponse=await fetch("/api/media/signature",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({folder:"editorial"})});
    const signature=await signatureResponse.json() as Signature;
    if(!signatureResponse.ok) { setUploadState(signature.error||"Image upload is unavailable"); return; }
    const upload=new FormData(); upload.set("file",file); upload.set("timestamp",String(signature.timestamp)); upload.set("folder",signature.folder); upload.set("signature",signature.signature); upload.set("api_key",signature.apiKey);
    const response=await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,{method:"POST",body:upload});
    const result=await response.json() as {secure_url?:string;error?:{message?:string}};
    if(!response.ok||!result.secure_url){setUploadState(result.error?.message||"Upload failed");return;}
    setImageUrl(result.secure_url); setUploadState("uploaded");
  }

  async function submit(formData:FormData){
    setState("saving");
    const destination=String(formData.get("destination")||"");
    const body={revision:selected?.revision??(selected?0:undefined),kind:formData.get("kind"),slug:formData.get("slug"),title:formData.get("title"),eyebrow:formData.get("eyebrow"),summary:formData.get("summary"),content:String(formData.get("content")||"").split("\n").filter(Boolean),image:imageUrl?{...selected?.image,url:imageUrl,alt:String(formData.get("imageAlt")||formData.get("title")||"")}:undefined,facts:String(formData.get("facts")||"").split("\n").filter(Boolean),related:destination?[{label:selected?.related?.[0]?.label||"Primary action",href:destination},...(selected?.related?.slice(1)||[])]:[],status:formData.get("status")};
    const response=await fetch("/api/content",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    const result=await response.json();setDetail(result.error||"");setState(response.ok?"saved":"error");if(response.ok){setSelected(result.entry);void load();}
  }

  return <div><label className="content-record-picker">Edit an existing database record<select value={selected?._id||""} onChange={event=>{const entry=entries.find(item=>item._id===event.target.value)||null;setSelected(entry);setImageUrl(entry?.image?.url||"");setState("");}}><option value="">Create a new record</option>{entries.map(entry=><option value={entry._id} key={entry._id}>{entry.kind} / {entry.title} / {entry.status}</option>)}</select></label><p>FEATURE controls supporter page copy, prompts and club lists. BADGE facts contain the activity kind followed by the milestone threshold. STORY records appear as newsroom stories when published.</p><form key={selected?._id||"new"} action={submit} className="content-manager">
    <div className="manager-grid"><label>Content type<select name="kind" defaultValue={selected?.kind||"SECTION"}><option>HOMEPAGE</option><option>SECTION</option><option>SPORT</option><option>COMPETITION</option><option>TEAM</option><option>VENUE</option><option>FEATURE</option><option>BADGE</option><option>STORY</option></select></label><label>URL slug<input name="slug" defaultValue={selected?.slug||""} required placeholder="home-hero" pattern="[a-z0-9-]+"/></label></div>
    <label>Editorial label<input name="eyebrow" defaultValue={selected?.eyebrow||""} placeholder="Built for local supporters"/></label>
    <label>Title<input name="title" defaultValue={selected?.title||""} required minLength={2}/></label>
    <label>Summary<textarea name="summary" defaultValue={selected?.summary||""} required minLength={20} rows={3}/></label>
    <label>Story paragraphs, one per line<textarea name="content" defaultValue={selected?.content?.join("\n")||""} rows={6}/></label>
    <label>Key facts, one per line<textarea name="facts" defaultValue={selected?.facts?.join("\n")||""} rows={4}/></label>
    <label>Primary action path<input name="destination" defaultValue={selected?.related?.[0]?.href||""} placeholder="/competitions"/></label>
    <fieldset className="media-picker"><legend>Editorial image</legend><div className="media-methods"><button type="button" onClick={()=>fileInput.current?.click()} disabled={uploadState==="uploading"}>{uploadState==="uploading"?<LoaderCircle className="spin"/>:<UploadCloud/>}Browse this device</button><span>or</span><label><Link2/><input value={imageUrl} onChange={(event)=>{setImageUrl(event.target.value);setUploadState("");}} type="url" placeholder="Paste a licensed image URL"/></label></div><input ref={fileInput} hidden type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event)=>{const file=event.target.files?.[0];if(file)uploadFile(file);}}/>{uploadState&&uploadState!=="uploading"&&uploadState!=="uploaded"?<p className="auth-error">{uploadState}</p>:null}{imageUrl?<div className="media-preview"><img src={imageUrl} alt="Selected editorial media preview"/><span><ImagePlus/><b>{uploadState==="uploaded"?"Uploaded to Cloudinary":"Image URL ready"}</b><button type="button" onClick={()=>{setImageUrl("");setUploadState("");if(fileInput.current)fileInput.current.value="";}} aria-label="Remove selected image"><X/></button></span></div>:<small>Upload JPG, PNG, WebP or AVIF from your device, or use a licensed image URL. The image is optional.</small>}<label className="media-alt">Image description<input name="imageAlt" defaultValue={selected?.image?.alt||""} placeholder="Describe the people, place and action in the image"/></label></fieldset>
    <label>Publication state<select name="status" defaultValue={selected?.status||"DRAFT"}><option>PUBLISHED</option><option>DRAFT</option><option>ARCHIVED</option></select></label>
    <button disabled={state==="saving"||uploadState==="uploading"}>{state==="saving"?<LoaderCircle className="spin"/>:<CheckCircle2/>}{state==="saving"?"Saving":"Save live content"}</button>
    {state==="saved"&&<p className="manager-success">Database content saved. Published entries appear on their public routes.</p>}{state==="error"&&<p className="auth-error">{detail||"Content could not be saved. Check your role and connection."}</p>}
  </form></div>;
}
