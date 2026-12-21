import { useEffect, useState } from "react";
import { CircleMarker, Tooltip, useMap, useMapEvents } from "react-leaflet";
import cities from "../../data/geonamesCities.json";
import { placeKey } from "../../data/placeSearch";

/** Label only real GeoNames cities visible in the coarse geographic overview.
 * Reserve space for selected/itinerary/search markers and larger cities first.
 */
function chooseVisibleCities(map, reserved) {
  const size=map.getSize();
  const limit=size.x < 500 ? 5 : 11;
  const placed=reserved.map(p=>map.latLngToContainerPoint([p.lat,p.lng]));
  const ignored=new Set(reserved.map(placeKey));
  const result=[];
  for(const [id,name,lat,lng,state] of cities) {
    const place={id:`geo:${id}`,name,city:name,state,lat,lng,kind:"City",category:"Town",source:"GeoNames",note:"City · GeoNames mapped point; not a street address."};
    if(ignored.has(place.id))continue;
    const p=map.latLngToContainerPoint([lat,lng]);
    const labelWidth=Math.min(145,Math.max(64,name.length*7+16));
    if(p.x<labelWidth/2+8||p.x>size.x-labelWidth/2-8||p.y<60||p.y>size.y-28)continue;
    if(placed.some(other=>Math.abs(other.x-p.x)<Math.max(105,labelWidth)&&Math.abs(other.y-p.y)<42))continue;
    result.push(place);placed.push(p);
    if(result.length===limit)break;
  }
  return result;
}
export default function FallbackCityLabels({reserved,onSelect}) {
  const map=useMap();
  const [visible,setVisible]=useState([]);
  useEffect(()=>{setVisible(chooseVisibleCities(map,reserved));},[map,reserved]);
  useMapEvents({moveend:()=>setVisible(chooseVisibleCities(map,reserved)),zoomend:()=>setVisible(chooseVisibleCities(map,reserved)),resize:()=>setVisible(chooseVisibleCities(map,reserved))});
  return visible.map(place=><CircleMarker key={place.id} center={[place.lat,place.lng]} radius={3.5} pathOptions={{color:"#244858",fillColor:"#244858",fillOpacity:1,weight:1}} eventHandlers={{click:()=>onSelect(place)}}><Tooltip permanent direction="top" offset={[0,-4]} className="tea-map-city-label">{place.name}</Tooltip></CircleMarker>);
}
