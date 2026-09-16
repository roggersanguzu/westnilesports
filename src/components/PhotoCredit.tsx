import Link from "next/link";
import {photoCredit} from "@/lib/editorialMedia";
export default function PhotoCredit({src}:{src:string}) {
  const photo=photoCredit(src);
  if(!photo)return null;
  return <Link className="editorial-photo-credit" href={`/image-credits#${photo.id}`}>Archive photo: {photo.author} · {photo.license}</Link>;
}
