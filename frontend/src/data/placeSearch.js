import { INDIA_DESTINATIONS } from "./indiaDestinations.js";

export const placeKey = place => place.id || place.name;
const normalize = value => String(value || "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim().replace(/\s+/g," ");
const categoryFor = kind => kind === "City" || kind === "Town / village" ? "Town" : kind === "Airport" || kind === "Railway station" || kind === "Airfield" ? "Transport" : kind === "Temple" || kind === "Shrine" ? "Spiritual" : "Landmark";

export function mapPlaceSearch(rawQuery, index = [], limit = 10) {
  const query = normalize(rawQuery);
  const point = rawQuery.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (point) {
    const lat=Number(point[1]), lng=Number(point[2]);
    return Math.abs(lat)<=85 && Math.abs(lng)<=180 ? [{ id:`point:${lat},${lng}`, name:`${lat}, ${lng}`, city:"",state:"Map coordinates",lat,lng,category:"Coordinates",note:"User-entered location; not a verified address.",source:"Coordinates" }] : [];
  }
  if (query.length<2) return [];
  const tokens=query.split(" ");
  const found=[];
  function score(names, context) {
    const n=names;
    if (n.includes(query)) return 100;
    if (n.some(name=>name.startsWith(query))) return 80;
    if (n.some(name=>name.includes(query))) return 65;
    if(tokens.length===1)return 0;
    const all=n.join(" ")+ " " + context;
    return tokens.every(token=>all.includes(token)) && tokens.some(token=>n.some(name=>name.includes(token))) ? 45 : 0;
  }
  for (const place of INDIA_DESTINATIONS) {
    const rank=Math.max(score([normalize(place.name)],normalize(place.city+" "+place.state+" "+place.category)),normalize(place.city)===query ? 60 : 0);
    if(rank) found.push({place,rank:rank+3,pop:0});
  }
  for(const row of index) {
    const [id,name,lat,lng,kind,state,district,pop,names,context]=row;
    const rank=score(names,context);
    if(rank) found.push({rank,pop,place:{id:`geo:${id}`,name,lat,lng,category:categoryFor(kind),kind,city:kind==="City"||kind==="Town / village"?name:district,state,district,note:`${kind} · GeoNames mapped point; not live inventory.`,source:"GeoNames"}});
  }
  return found.sort((a,b)=>b.rank-a.rank || b.pop-a.pop || a.place.name.localeCompare(b.place.name)).slice(0,limit).map(item=>item.place);
}
