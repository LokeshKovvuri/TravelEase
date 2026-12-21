import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Chip, IconButton, TextField, Typography } from "@mui/material";
import { Close, LocationOn, MyLocation, Search } from "@mui/icons-material";
import { mapPlaceSearch, placeKey } from "../../data/placeSearch";
let sharedIndex;
export default function MapPlaceSearch({onSelect,onRecenter,onResults,selected,initialPlace=""}) {
  const [query,setQuery]=useState(initialPlace);
  const [index,setIndex]=useState(sharedIndex || []);
  const [status,setStatus]=useState(sharedIndex?"ready":"idle");
  const [open,setOpen]=useState(Boolean(initialPlace));
  useEffect(()=>{setQuery(initialPlace);setOpen(Boolean(initialPlace));},[initialPlace]);
  const first=useRef(null);
  const input=useRef(null);
  useEffect(()=>{
    if(query.trim().length<2 || status!=="idle")return;
    setStatus("loading");
    import("../../data/geonamesIndia.json").then(module=>{
      sharedIndex=module.default; setIndex(sharedIndex);setStatus("ready");
    }).catch(()=>{setStatus("failed");});
    // Only request once when the first actual search starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[query.trim().length>=2]);
  const results=useMemo(()=>mapPlaceSearch(query,index),[query,index]);
  useEffect(()=>{
    const timer=setTimeout(()=>onResults(open&&query.trim().length>=2&&status!=="loading"?results.slice(0,6):[]),280);
    return ()=>clearTimeout(timer);
  },[open,query,results,status,onResults]);
  function choose(place){onResults([]);onSelect(place);setQuery(place.name);setOpen(false);}
  function clear(){setQuery("");setOpen(false);onResults([]);onRecenter();input.current?.focus();}
  return <Box component="section" aria-label="Search the map" sx={{p:{xs:1.5,md:2},mb:1.5,bgcolor:"#101B2C",border:"1px solid #364662",borderRadius:3}}>
    <Box sx={{display:"flex",alignItems:"center",gap:1,flexWrap:"wrap",mb:1}}>
      <Typography sx={{fontWeight:850,color:"#fff",fontSize:16}}>Find places on the map</Typography>
      <Chip size="small" label="India place directory" sx={{bgcolor:"#273352",color:"#C9D5FF"}}/>
    </Box>
    <Box sx={{display:"flex",gap:1,alignItems:"center"}}>
      <TextField inputRef={input} size="small" fullWidth placeholder="City, railway station, landmark or lat, lng" value={query} onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setOpen(true);}} onKeyDown={e=>{if(e.key==="ArrowDown"&&results.length){e.preventDefault();first.current?.focus();}else if(e.key==="Enter"&&results.length){e.preventDefault();choose(results[0]);}else if(e.key==="Escape")setOpen(false);}} slotProps={{htmlInput:{"aria-label":"Search map places","aria-controls":"tea-map-search-results","aria-expanded":open},input:{startAdornment:<Search sx={{mr:1,color:"#A99FFF"}}/>}}} sx={{"& .MuiOutlinedInput-root":{color:"#fff",bgcolor:"#080F1E"}}}/>
      <IconButton aria-label="Clear search and recenter" disabled={!query&&!selected} onClick={clear} sx={{color:"#D4D9F6"}}><Close/></IconButton>
      <IconButton aria-label="Recenter map" onClick={()=>{setOpen(false);onResults([]);onRecenter();}} sx={{color:"#B6ABFF"}}><MyLocation/></IconButton>
    </Box>
    <Typography sx={{fontSize:11.5,color:"#AAB8CC",mt:1}}>Local searches do not send your query to a geocoding service. Data: <a href="https://www.geonames.org/export/" target="_blank" rel="noreferrer" style={{color:"#B9AFFF"}}>GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" style={{color:"#B9AFFF"}}>CC BY 4.0</a>), adapted. Not a street-address or real-time business directory.</Typography>
    {selected&&!open&&<Typography role="status" sx={{color:"#C7E5FF",fontSize:12,mt:1}}>Selected pin: {selected.name} · {[selected.kind||selected.category,selected.district||selected.state].filter(Boolean).join(" · ")}</Typography>}
    {open&&query.trim().length>=2&&<Box id="tea-map-search-results" sx={{maxHeight:260,overflowY:"auto",mt:1}}>
      <Typography role="status" sx={{color:"#BBC7DC",fontSize:12,py:.5}}>{status==="loading"?"Loading place directory…":status==="failed"?"Directory unavailable; showing curated places and coordinates.":results.length?results.length+" matching places":"No matching places. Try another spelling, region or coordinates."}</Typography>
      {results.map((place,i)=><Button ref={i===0?first:null} key={placeKey(place)} onClick={()=>choose(place)} fullWidth startIcon={<LocationOn/>} sx={{textAlign:"left",justifyContent:"flex-start",color:"#FFF",textTransform:"none",borderBottom:"1px solid #29364D",py:1,display:"flex"}}>
        <Box sx={{minWidth:0}}><Typography sx={{fontWeight:800,fontSize:14,overflowWrap:"anywhere"}}>{place.name}</Typography><Typography sx={{fontSize:12,color:"#B3C0D3",overflowWrap:"anywhere"}}>{[place.kind||place.category,place.district||place.city,place.state].filter(Boolean).join(" · ")}</Typography></Box>
      </Button>)}
    </Box>}
  </Box>;
}
