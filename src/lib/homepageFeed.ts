type DatedStory = {title:string;slug:string;href?:string;publishedAt?:string;image:string};
export function homepageFeed<T extends DatedStory>(items:T[], reservedImages:string[]=[]):T[] {
  const titles = new Set<string>(), links = new Set<string>(), images = new Set(reservedImages);
  return [...items].sort((a,b)=>(Date.parse(b.publishedAt||"")||0)-(Date.parse(a.publishedAt||"")||0))
    .filter(item=>{
      const title=item.title.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
      const href=item.href||`/stories/${item.slug}`;
      if(titles.has(title)||links.has(href)) return false;
      titles.add(title);links.add(href);return true;
    }).map(item=>{
      const image=item.image && !images.has(item.image) ? item.image : "";
      if(image)images.add(image);
      return {...item,image};
    });
}
