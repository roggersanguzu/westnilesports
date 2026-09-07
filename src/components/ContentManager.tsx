"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Link2, LoaderCircle, UploadCloud, X } from "lucide-react";

type Signature = { timestamp:number;folder:string;signature:string;cloudName:string;apiKey:string;error?:string };

export default function ContentManager() {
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
    const body={kind:formData.get("kind"),slug:formData.get("slug"),title:formData.get("title"),eyebrow:formData.get("eyebrow"),summary:formData.get("summary"),content:String(formData.get("content")||"").split("\n").filter(Boolean),image:imageUrl?{url:imageUrl,alt:String(formData.get("imageAlt")||formData.get("title")||"")}:undefined,facts:String(formData.get("facts")||"").split("\n").filter(Boolean),related:destination?[{label:"Primary action",href:destination}]:[],status:formData.get("status")};
    const response=await fetch("/api/content",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    setState(response.ok?"saved":"error");
  }

  return <form action={submit} className="content-manager">
    <div className="manager-grid"><label>Content type<select name="kind" defaultValue="SECTION"><option>HOMEPAGE</option><option>SECTION</option><option>SPORT</option><option>COMPETITION</option><option>TEAM</option><option>VENUE</option></select></label><label>URL slug<input name="slug" required placeholder="home-hero" pattern="[a-z0-9-]+"/></label></div>
    <label>Editorial label<input name="eyebrow" placeholder="Built for local supporters"/></label>
    <label>Title<input name="title" required minLength={2}/></label>
    <label>Summary<textarea name="summary" required minLength={20} rows={3}/></label>
    <label>Story paragraphs, one per line<textarea name="content" rows={6}/></label>
    <label>Key facts, one per line<textarea name="facts" rows={4}/></label>
    <label>Primary action path<input name="destination" placeholder="/competitions"/></label>
    <fieldset className="media-picker"><legend>Editorial image</legend><div className="media-methods"><button type="button" onClick={()=>fileInput.current?.click()} disabled={uploadState==="uploading"}>{uploadState==="uploading"?<LoaderCircle className="spin"/>:<UploadCloud/>}Browse this device</button><span>or</span><label><Link2/><input value={imageUrl} onChange={(event)=>{setImageUrl(event.target.value);setUploadState("");}} type="url" placeholder="Paste a licensed image URL"/></label></div><input ref={fileInput} hidden type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event)=>{const file=event.target.files?.[0];if(file)uploadFile(file);}}/>{uploadState&&uploadState!=="uploading"&&uploadState!=="uploaded"?<p className="auth-error">{uploadState}</p>:null}{imageUrl?<div className="media-preview"><img src={imageUrl} alt="Selected editorial media preview"/><span><ImagePlus/><b>{uploadState==="uploaded"?"Uploaded to Cloudinary":"Image URL ready"}</b><button type="button" onClick={()=>{setImageUrl("");setUploadState("");if(fileInput.current)fileInput.current.value="";}} aria-label="Remove selected image"><X/></button></span></div>:<small>Upload JPG, PNG, WebP or AVIF from your device, or use a licensed image URL. The image is optional.</small>}<label className="media-alt">Image description<input name="imageAlt" placeholder="Describe the people, place and action in the image"/></label></fieldset>
    <label>Publication state<select name="status" defaultValue="PUBLISHED"><option>PUBLISHED</option><option>DRAFT</option><option>ARCHIVED</option></select></label>
    <button disabled={state==="saving"||uploadState==="uploading"}>{state==="saving"?<LoaderCircle className="spin"/>:<CheckCircle2/>}{state==="saving"?"Saving":"Save live content"}</button>
    {state==="saved"&&<p className="manager-success">Published content saved. The public route will use it immediately.</p>}{state==="error"&&<p className="auth-error">Content could not be saved. Confirm your role and database connection.</p>}
  </form>;
}
