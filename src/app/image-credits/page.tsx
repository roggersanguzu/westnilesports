import PublicNav from "@/components/PublicNav";
import photos from "@/lib/photoCredits.json";
export default function ImageCredits(){
  return <main className="section-landing"><PublicNav/><header className="section-masthead"><div><span>OUR PHOTOGRAPHY</span><h1>Local sport. Credited photographers.</h1><p>Archive photographs provide context for our sport desks. Captions identify the actual place or event; they do not represent a newly reported match.</p></div></header><section className="photo-credit-list">
    {photos.map(photo=><article id={photo.id} key={photo.id}><span>{photo.license}</span><h2>{photo.alt}</h2><p>Photograph: <strong>{photo.author}</strong></p><p>{photo.changes}</p><div><a href={photo.source} target="_blank" rel="noreferrer">Source and original description</a><a href={photo.licenseUrl} target="_blank" rel="noreferrer">Reuse licence</a><a href={photo.src}>View web photograph</a></div></article>)}
    <article id="namboole"><span>CC0 1.0</span><h2>Mandela National Stadium, western gate</h2><p>Photograph: <strong>Ssemmanda will</strong>, 6 February 2025. Resized and converted to WebP.</p><div><a href="https://commons.wikimedia.org/wiki/File:Mandela_National_Stadium,_Namboole_04.jpg">Original photograph</a><a href="https://creativecommons.org/publicdomain/zero/1.0/">Reuse licence</a></div></article>
  </section></main>;
}
