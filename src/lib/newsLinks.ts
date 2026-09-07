export function newsHref(item:{id:string;sport:string}) { return `/newswire/${item.id}?sport=${encodeURIComponent(item.sport)}`; }
export const supportedNewsSports=["Football","Rugby","Netball","Volleyball","Basketball","Athletics","Hockey","Tennis","Boxing","Motorsport"];
