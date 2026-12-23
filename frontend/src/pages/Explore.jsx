import { useCallback, useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { CircleMarker, MapContainer, Polyline, Popup, Tooltip, useMap } from "react-leaflet";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Link,
  TextField,
  Typography,
} from "@mui/material";
import { Explore as ExploreIcon, LocationOn, Search, HotelRounded, FlightRounded, TrainRounded, DirectionsBusRounded, LocalTaxiRounded, AutoAwesomeRounded, ArrowOutwardRounded } from "@mui/icons-material";

import { DESTINATION_CATEGORIES, INDIA_DESTINATIONS } from "../data/indiaDestinations";
import { addStop, moveStop, itineraryDistance, directionsUrl, ROUTE_MODES } from "../data/itinerary";
import "leaflet/dist/leaflet.css";
import VectorBasemap from "../components/location/VectorBasemap";
import FallbackCityLabels from "../components/location/FallbackCityLabels";
import MapPlaceSearch from "../components/location/MapPlaceSearch";
import { placeKey } from "../data/placeSearch";


const INDIA_CENTER = [22.8, 78.9];
const journeyOptions = [
  { label: "Stays", detail: "Find a place to unwind", path: "/hotels", icon: HotelRounded, accent: "#b7a8fa" },
  { label: "Flights", detail: "Take to the skies", path: "/flights", icon: FlightRounded, accent: "#9fc5fe" },
  { label: "Trains", detail: "Explore by rail", path: "/trains", icon: TrainRounded, accent: "#f2bb8b" },
  { label: "Buses", detail: "Travel by road", path: "/buses", icon: DirectionsBusRounded, accent: "#94ddb8" },
  { label: "Cabs", detail: "Get around town", path: "/cabs", icon: LocalTaxiRounded, accent: "#9ce5ef" },
  { label: "AI Planner", detail: "Build your itinerary", path: "/ai-planner", icon: AutoAwesomeRounded, accent: "#e8b4f2" },
];

const CATEGORY_COLOURS = {
  Heritage: "#A78BFA",
  Nature: "#34D399",
  Beach: "#38BDF8",
  Spiritual: "#FBBF24",
  Culture: "#FB7185",
  Adventure: "#F97316",
  Wildlife: "#A3E635",
  Town: "#65DAFF", Transport: "#FBC47E", Landmark: "#C8A7FF", Coordinates: "#F4F6FF",
};


function MapViewport({ destination, stops, fitVersion, mapStatus, searchPreview }) {
  const map = useMap();

  useEffect(() => {
    if (destination) {
      map.flyTo([destination.lat, destination.lng], ["ready","partial"].includes(mapStatus) ? (destination.id ? 13 : 9) : 6, { duration: 0.7 });
    } else if (searchPreview.length > 0) {
      map.fitBounds(searchPreview.map(place=>[place.lat,place.lng]), {padding:[36,45],maxZoom:["ready","partial"].includes(mapStatus)?12:8,animate:false});
    } else if (stops.length > 0) {
      map.fitBounds(stops.map(stop => [stop.lat, stop.lng]), { padding: [30, 30], maxZoom: 9, animate: false });
    } else {
      map.flyTo(INDIA_CENTER, 5, { duration: 0.7 });
    }
  }, [destination, map, stops, fitVersion, mapStatus, searchPreview]);

  return null;
}


function Explore() {
  const navigate = useNavigate();
  const [searchParams]=useSearchParams();
  const initialPlace=(searchParams.get("place")||"").slice(0,200);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [stops, setStops] = useState([]);
  const [fitVersion, setFitVersion] = useState(0);
  const [mapStatus, setMapStatus] = useState("loading");
  const [mapAttempt, setMapAttempt] = useState(0);
  const [searchPreview,setSearchPreview]=useState([]);
  const onMapResults=useCallback((places)=>{
    setSearchPreview(current=>current.length===places.length&&current.every((p,i)=>placeKey(p)===placeKey(places[i]))?current:places);
    if(places.length)setSelectedDestination(null);
  },[]);

  const filteredDestinations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return INDIA_DESTINATIONS.filter((destination) => {
      const matchesCategory = category === "All" || destination.category === category;
      const matchesQuery = !normalizedQuery || [
        destination.name,
        destination.city,
        destination.state,
        destination.region,
        destination.category,
      ].join(" ").toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  useEffect(() => {
    if (
      selectedDestination && !selectedDestination.id &&
      !filteredDestinations.some((destination) => placeKey(destination) === placeKey(selectedDestination))
    ) {
      setSelectedDestination(null);
    }
  }, [filteredDestinations, selectedDestination]);

  const mapDestinations=useMemo(()=>{
    const places=searchPreview.length?searchPreview:filteredDestinations;
    const entries=[...places,...stops,...(selectedDestination?[selectedDestination]:[])];
    return [...new Map(entries.map(p=>[placeKey(p),p])).values()];
  },[filteredDestinations,stops,selectedDestination,searchPreview]);
  const reserved=useMemo(()=>[...stops,...searchPreview,...(selectedDestination?[selectedDestination]:[])],[stops,searchPreview,selectedDestination]);
  const totalKm = itineraryDistance(stops);
  const fitItinerary = () => {
    setSelectedDestination(null);
    setSearchPreview([]);
    setFitVersion(version => version + 1);
  };
  const handleAddStop = (destination) => {
    setStops(current => addStop(current, destination));
    setSelectedDestination(null);
  };

  const handleFindStays = (destination) => {
    navigate(`/hotels?city=${encodeURIComponent(destination.city)}`);
  };

  const resetMap = () => {
    setSearchPreview([]);
    setQuery("");
    setCategory("All");
    setSelectedDestination(null);
  };

  return (
    <Box sx={{ minHeight: "calc(100vh - 72px)", background: "radial-gradient(circle at 70% 0%, rgba(85, 73, 255, .2), transparent 30%), #060A13", py: { xs: 3, md: 4 } }}>
      <Container maxWidth="xl">
        <section className="tea-explore-hero">
          <div className="tea-explore-hero-copy">
            <span className="tea-kicker">TEA · EXPLORE INDIA</span>
            <h1>Every journey<br />starts <em>somewhere.</em></h1>
            <p>Discover new places, find a stay, plan transport and make the most of your next trip.</p>
            <a className="tea-explore-cta" href="#destination-map"><LocationOn /> Explore the map <ArrowOutwardRounded /></a>
          </div>
          <div className="tea-explore-orbit" aria-hidden="true">
            <div className="tea-orbit-ring tea-orbit-ring-1" /><div className="tea-orbit-ring tea-orbit-ring-2" />
            <span className="tea-orbit-pin tea-orbit-pin-1"><LocationOn /></span><span className="tea-orbit-pin tea-orbit-pin-2"><FlightRounded /></span>
            <span className="tea-orbit-center"><ExploreIcon /></span>
            <span className="tea-orbit-caption">INDIA · 28 STATES &amp; 8 UTs</span>
          </div>
        </section>
        <section className="tea-journey-options" aria-label="Plan your trip">
          <div className="tea-section-heading"><div><span className="tea-kicker">PLAN YOUR TRIP</span><h2>How do you want to travel?</h2></div><RouterLink to="/offers">Explore travel picks <ArrowOutwardRounded /></RouterLink></div>
          <div className="tea-journey-grid">
            {journeyOptions.map(({ label, detail, path, icon: Icon, accent }) => (
              <RouterLink to={path} key={path} className="tea-journey-tile" style={{ "--tile-accent": accent }}>
                <div className="tea-journey-icon"><Icon /></div><div><strong>{label}</strong><small>{detail}</small></div><ArrowOutwardRounded className="tea-journey-arrow" />
              </RouterLink>
            ))}
          </div>
        </section>
        <Box id="destination-map" sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mb: 2.2, scrollMarginTop: "84px" }}>
          <Box sx={{ maxWidth: 710 }}>
            <Typography className="tea-kicker">THE DISCOVERY MAP</Typography>
            <Typography component="h2" sx={{ color: "#fff", mt: 0.6, fontSize: { xs: 24, sm: 30, md: 35 }, lineHeight: 1.2, fontWeight: 700, letterSpacing: "-.045em" }}>Build your India itinerary</Typography>
            <Typography sx={{ color: "#a5b0c4", mt: 0.8, lineHeight: 1.65, fontSize: ".88rem" }}>Browse {INDIA_DESTINATIONS.length} curated highlights, select up to 12 stops and arrange a multi-stop journey. The map shows approximate place locations, not live transport.</Typography>
          </Box>
          <Link href="https://www.incredibleindia.gov.in/en/destinations" target="_blank" rel="noreferrer" sx={{ color: "#B7B0FF", fontSize: 12 }}>Official tourism directory ↗</Link>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(250px, 320px) minmax(0, 1fr)" }, gap: 2.5, alignItems: "start" }}>
          <Box sx={{ order:{xs:2,lg:0}, p: 2, border: "1px solid #283246", borderRadius: 3.5, background: "rgba(15, 20, 32, .92)" }}>
            <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>Find a destination</Typography>
            <TextField
              fullWidth
              size="small"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Place, state or interest"
              slotProps={{ htmlInput: { "aria-label": "Search destinations" } }}
              InputProps={{ startAdornment: <Search sx={{ mr: 1, color: "#8B7FFF" }} /> }}
              sx={{ mt: 1.5, ...searchFieldSx }}
            />
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8, mt: 1.5 }}>
              {DESTINATION_CATEGORIES.map((option) => (
                <Chip
                  key={option}
                  label={option}
                  onClick={() => setCategory(option)}
                  sx={{
                    height: 36,
                    border: category === option ? "1px solid #8B7FFF" : "1px solid #2A3441",
                    color: category === option ? "#fff" : "#AAB2BF",
                    background: category === option ? "rgba(108,99,255,.24)" : "transparent",
                    cursor: "pointer",
                  }}
                />
              ))}
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2, mb: 1 }}>
              <Typography sx={{ color: "#9BA4B5", fontSize: 12 }}>{filteredDestinations.length} places shown</Typography>
              {(query || category !== "All" || selectedDestination) && <Button size="small" onClick={resetMap} sx={{ color: "#B7B0FF", textTransform: "none" }}>Reset</Button>}
            </Box>
            <Box sx={{ maxHeight: { xs: 200, sm: 285, lg: 480 }, overflowY: "auto", pr: 0.5, display: "flex", flexDirection: "column", gap: 1 }}>
              {filteredDestinations.map((destination) => {
                const selected = selectedDestination && placeKey(selectedDestination) === placeKey(destination);
                return (
                  <Box
                    key={placeKey(destination)}
                    component="button"
                    type="button"
                    onClick={() => setSelectedDestination(destination)}
                    aria-pressed={selected}
                    sx={{ textAlign: "left", p: 1.35, borderRadius: 2, border: selected ? "1px solid #8B7FFF" : "1px solid #263143", background: selected ? "rgba(108,99,255,.17)" : "#0C121D", color: "#fff", cursor: "pointer", "&:hover": { borderColor: "#7768FF" } }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 800 }}>{destination.name}</Typography>
                      <Box sx={{ width: 8, height: 8, flexShrink: 0, borderRadius: "50%", background: CATEGORY_COLOURS[destination.category] }} />
                    </Box>
                    <Typography sx={{ color: "#9BA4B5", fontSize: 11.5, mt: 0.35 }}>{destination.city}, {destination.state}</Typography>
                  </Box>
                );
              })}
              {filteredDestinations.length === 0 && <Typography sx={{ color: "#9BA4B5", p: 2, textAlign: "center", fontSize: 13 }}>No highlights match that search.</Typography>}
            </Box>
          </Box>

          <Box sx={{ order:{xs:1,lg:0}, minWidth: 0 }}>
            <MapPlaceSearch initialPlace={initialPlace} onResults={onMapResults} onSelect={place=>{setQuery("");setCategory("All");setSearchPreview([]);setSelectedDestination(place);}} onRecenter={fitItinerary} selected={selectedDestination}/>
            <Box sx={{ height: { xs: 390, md: 610 }, overflow: "hidden", position: "relative", isolation: "isolate", zIndex: 0, borderRadius: 3.5, border: "1px solid rgba(127, 111, 255, .55)", boxShadow: "0 16px 48px rgba(0, 0, 0, .28)",
              "& .tea-map-city-label":{background:"rgba(242,250,246,.94)",color:"#163D4C",border:"1px solid #77929A",fontWeight:700,fontSize:11,boxShadow:"0 1px 4px #0002"},
              "& .tea-map-selected-label":{background:"#152142",color:"#fff",border:"2px solid #A4B9FF",fontWeight:900,fontSize:13,boxShadow:"0 3px 12px #0006",maxWidth:180,whiteSpace:"normal",textAlign:"center",zIndex:700},
              "& .tea-map-stop-label":{background:"#30245D",color:"#fff",fontWeight:800,fontSize:11,maxWidth:145,whiteSpace:"normal",textAlign:"center"},
              "& .tea-map-result-label":{background:"#FFF",color:"#172C45",border:"1px solid #7896B2",fontWeight:800,fontSize:11,maxWidth:135,whiteSpace:"normal",textAlign:"center"} }}>
              <MapContainer center={INDIA_CENTER} zoom={5} minZoom={4} maxZoom={15} scrollWheelZoom={false} style={{ height: "100%", width: "100%", background:"#B8D8EA" }}>
                <VectorBasemap attempt={mapAttempt} onStatus={setMapStatus} />
                <MapViewport destination={selectedDestination} stops={stops} fitVersion={fitVersion} mapStatus={mapStatus} searchPreview={searchPreview} />
                {mapStatus!=="ready"&&<FallbackCityLabels reserved={reserved} onSelect={place=>{setSearchPreview([]);setSelectedDestination(place);}}/>}
                {stops.length > 1 && <Polyline positions={stops.map(stop => [stop.lat, stop.lng])} pathOptions={{ color: "#8b7fff", weight: 4, dashArray: "9 8", opacity: .9 }} />}
                {mapDestinations.map((destination) => {
                  const selected = selectedDestination && placeKey(selectedDestination) === placeKey(destination);
                  const previewIndex=searchPreview.findIndex(place=>placeKey(place)===placeKey(destination));
                  const stopIndex = stops.findIndex(stop => placeKey(stop) === placeKey(destination));
                  return (
                    <CircleMarker
                      key={placeKey(destination)}
                      center={[destination.lat, destination.lng]}
                      radius={selected || stopIndex >= 0 ? 10 : 6}
                      pathOptions={{ color: "#fff", weight: selected || stopIndex >= 0 ? 3 : 1.5, fillColor: CATEGORY_COLOURS[destination.category], fillOpacity: 0.95 }}
                      eventHandlers={{ click: () => {setSearchPreview([]);setSelectedDestination(destination);} }}
                    >
                      <Popup>
                        <strong>{destination.name}</strong><br />
                        {destination.city}, {destination.state}<br />
                        <span>{destination.category}</span><br />
                        <button type="button" disabled={stopIndex >= 0 || stops.length >= 12} onClick={() => handleAddStop(destination)}>{stopIndex >= 0 ? "In itinerary" : "Add this stop"}</button>
                      </Popup>
                      {(stopIndex>=0||selected||previewIndex>=0)&&<Tooltip key={selected?"selected":stopIndex>=0?`stop-${stopIndex}`:`preview-${previewIndex}`} permanent direction={selected||stopIndex>=0?"top":previewIndex%2?"bottom":"top"} offset={previewIndex%2&&!selected&&stopIndex<0?[0,8]:[0,-8]} className={selected?"tea-map-selected-label":stopIndex>=0?"tea-map-stop-label":"tea-map-result-label"}>{stopIndex>=0?`${stopIndex+1} · ${destination.name}`:destination.name}</Tooltip>}
                    </CircleMarker>
                  );
                })}
              </MapContainer>
              <Box sx={{position:"absolute",top:12,right:12,zIndex:401,bgcolor:"rgba(9,18,32,.9)",borderRadius:1.5,color:"#fff",fontWeight:800,fontSize:10.5,px:1,py:.6,pointerEvents:"none"}}>{mapStatus==="ready"?"STREET MAP · OPENFREEMAP":mapStatus==="partial"?"STREET MAP · LIMITED DETAIL":"LOCAL GEOGRAPHIC OVERVIEW"}</Box>
            </Box>

            {mapStatus === "loading" && <Alert severity="info" sx={{mt:1.5}}>Loading the street map; the local overview and itinerary remain available.</Alert>}
            {mapStatus==="partial"&&<Alert severity="info" sx={{mt:1.5}}>Some street-map detail could not load. Available street data and local place labels remain visible. <Button size="small" onClick={()=>setMapAttempt(n=>n+1)}>Retry street map</Button></Alert>}
            {mapStatus === "fallback" && <Alert severity="warning" role="status" sx={{mt:1.5}}>Street map unavailable. Showing a coarse local land-and-water overview, not streets. Place search, pins and your itinerary still work. <Button size="small" onClick={()=>setMapAttempt(n=>n+1)}>Retry street map</Button> {selectedDestination && <Link href={`https://www.openstreetmap.org/?mlat=${selectedDestination.lat}&mlon=${selectedDestination.lng}#map=13/${selectedDestination.lat}/${selectedDestination.lng}`} target="_blank" rel="noreferrer" sx={{fontWeight:800,color:"inherit",textDecoration:"underline"}}>Open selected pin in OpenStreetMap ↗</Link>}</Alert>}
            <Typography sx={{fontSize:11.5,color:"#AAB8CC",mt:1}}>Basemap: <Link href="https://openfreemap.org/" target="_blank" rel="noreferrer" sx={{color:"#B9AFFF"}}>OpenFreeMap</Link> · <Link href="https://openmaptiles.org/" target="_blank" rel="noreferrer" sx={{color:"#B9AFFF"}}>© OpenMapTiles</Link> · <Link href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" sx={{color:"#B9AFFF"}}>OpenStreetMap contributors</Link> · <Link href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer" sx={{color:"#B9AFFF"}}>Report a basemap issue</Link> · Local overview geography: <Link href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer" sx={{color:"#B9AFFF"}}>Natural Earth</Link> · Place names: <Link href="https://www.geonames.org/export/" target="_blank" rel="noreferrer" sx={{color:"#B9AFFF"}}>GeoNames</Link></Typography>
            {selectedDestination ? (
              <Box sx={{ mt: 2, p: { xs: 2, md: 2.5 }, borderRadius: 3, border: "1px solid #303A51", background: "linear-gradient(120deg, rgba(91,75,255,.2), rgba(12,18,29,.95))", display: "flex", gap: 2, justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, flexDirection: { xs: "column", sm: "row" } }}>
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}><LocationOn sx={{ color: CATEGORY_COLOURS[selectedDestination.category] }} /><Typography sx={{ color: "#fff", fontWeight: 900, fontSize: 19 }}>{selectedDestination.name}</Typography></Box>
                  <Typography sx={{ color: "#B0B8C7", mt: 0.5 }}>{[selectedDestination.district || selectedDestination.city, selectedDestination.state].filter(Boolean).join(", ")} · {selectedDestination.note}</Typography>
                </Box>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                <Button onClick={() => handleAddStop(selectedDestination)} disabled={stops.length >= 12 || stops.some(stop => placeKey(stop) === placeKey(selectedDestination))} variant="outlined" sx={{ color: "#D8D1FF", textTransform: "none", borderColor: "#8B7FFF" }}>Add to itinerary</Button>
                <Button disabled={!selectedDestination.city} startIcon={<ExploreIcon />} onClick={() => handleFindStays(selectedDestination)} sx={{ flexShrink: 0, borderRadius: 2, color: "#fff", fontWeight: 800, textTransform: "none", background: "linear-gradient(135deg, #6C63FF, #00AEEF)" }}>Find stays</Button>
                </Box>
              </Box>
            ) : (
              <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 1.25, color: "#9BA4B5", fontSize: 12 }}>
                {Object.entries(CATEGORY_COLOURS).map(([label, colour]) => <Box key={label} sx={{ display: "flex", alignItems: "center", gap: 0.6 }}><Box sx={{ width: 8, height: 8, borderRadius: "50%", background: colour }} />{label}</Box>)}
              </Box>
            )}
            <Box component="section" aria-labelledby="itinerary-heading" sx={{ mt: 2, p: { xs: 2, md: 2.5 }, borderRadius: 3.5, border: "1px solid #303A51", background: "#101725" }}>
              <Box sx={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                <Box>
                  <Typography id="itinerary-heading" component="h3" sx={{ color: "#fff", fontSize: 20, fontWeight: 900 }}>Your map itinerary</Typography>
                  <Typography role="status" sx={{ color: "#b8bdcb", fontSize: 13 }}>{stops.length} {stops.length === 1 ? "stop" : "stops"} · {Math.round(totalKm).toLocaleString("en-IN")} km straight-line total</Typography>
                </Box>
                <Box sx={{ display: "flex", gap: .5 }}>
                  <Button disabled={!stops.length} onClick={fitItinerary} sx={{ color: "#B7B0FF", textTransform: "none" }}>Show route</Button>
                  <Button disabled={!stops.length} onClick={() => setStops([])} sx={{ color: "#F5AE9B", textTransform: "none" }}>Clear itinerary</Button>
                </Box>
              </Box>
              {stops.length === 0 ? <Typography sx={{ color: "#9BA4B5", mt: 2 }}>Choose a destination on the map or list and add it as a stop. Reorder stops for your own travel plan.</Typography> :
                <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, mt: 2, display: "grid", gap: 1 }}>
                  {stops.map((stop, index) => <Box component="li" key={placeKey(stop)} sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", bgcolor: "#0C121D", borderRadius: 2, p: 1.25 }}>
                    <Box component="span" sx={{ color: "#D5CBFF", fontWeight: 900, borderRadius: 99, bgcolor: "#292247", p: "4px 9px" }}>{index + 1}</Box>
                    <Box sx={{ flex: 1, minWidth: 100 }}><Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 13 }}>{stop.name}</Typography><Typography sx={{ color: "#9BA4B5", fontSize: 11 }}>{stop.city}</Typography></Box>
                    <Box sx={{ display: "flex", flexWrap: "wrap" }}>
                      <Button size="small" aria-label={`Move ${stop.name} earlier`} disabled={index === 0} onClick={() => { setSelectedDestination(null); setStops(current => moveStop(current,index,-1)); }} sx={{ minWidth: 36, color: "#B7B0FF" }}>↑</Button>
                      <Button size="small" aria-label={`Move ${stop.name} later`} disabled={index === stops.length - 1} onClick={() => { setSelectedDestination(null); setStops(current => moveStop(current,index,1)); }} sx={{ minWidth: 36, color: "#B7B0FF" }}>↓</Button>
                      <Button size="small" onClick={() => { setSelectedDestination(null); setStops(current => current.filter(item => placeKey(item) !== placeKey(stop))); }} aria-label={`Remove ${stop.name}`} sx={{ minWidth: 36, color: "#F5AE9B" }}>×</Button>
                    </Box>
                  </Box>)}
                </Box>
              }
              {stops.length > 1 && (
                <Box component="section" aria-labelledby="directions-heading" sx={{ mt: 2, display: "grid", gap: 1 }}>
                  <Typography id="directions-heading" component="h4" sx={{ color: "#fff", fontWeight: 800 }}>Directions between stops</Typography>
                  <Typography sx={{ color: "#B8BDCB", fontSize: 12 }}>Choose a travel mode to open Google Maps in a new tab. Only the selected pair of coordinates is shared when you click.</Typography>
                  {stops.slice(1).map((destination, index) => (
                    <Box key={`${placeKey(stops[index])}-${placeKey(destination)}`} sx={{ p: 1.25, borderRadius: 2, bgcolor: "#0C121D", minWidth: 0 }}>
                      <Typography sx={{ color: "#fff", fontSize: 13, fontWeight: 800, overflowWrap: "anywhere" }}>{stops[index].name} → {destination.name}</Typography>
                      <Box sx={{ display: "flex", gap: .5, flexWrap: "wrap", mt: .5 }}>
                        {ROUTE_MODES.map(([mode, label]) => (
                          <Button key={mode} component="a" size="small" href={directionsUrl(stops[index], destination, mode)} target="_blank" rel="noopener noreferrer" aria-label={`${label} directions from ${stops[index].name} to ${destination.name} in Google Maps (new tab)`} sx={{ color: "#B7B0FF", textTransform: "none" }}>{label} ↗</Button>
                        ))}
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
              <Typography sx={{ color: "#B8BDCB", fontSize: 12, mt: 2 }}>Dashed lines join your selected stops directly. This is a rough geographic plan, not road routing, a timetable, a fare or a journey-time estimate. Stops reset when you leave this page.</Typography>
            </Box>
            <Box component="section" aria-labelledby="transport-data-heading" sx={{ mt: 2, p: { xs: 2, md: 2.5 }, border: "1px solid #303A51", borderRadius: 3.5, background: "#101725" }}>
              <Typography id="transport-data-heading" component="h3" sx={{ color: "#fff", fontSize: 18, fontWeight: 900, mb: 1 }}>Travel data availability</Typography>
              <Typography sx={{ color: "#9BA4B5", fontSize: 13, mb: 1.5 }}>TEA has no verified live transit feed connected. Map locations use our curated list and local GeoNames directory; schedules, live positions and fares are not displayed here.</Typography>
              {[["Flight","/flights"],["Train","/trains"],["Bus","/buses"],["Cab","/cabs"]].map(([label,path]) => <Box key={path} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1, py: 1, borderTop: "1px solid #283246" }}>
                <Typography sx={{ color: "#fff", fontSize: 13, fontWeight: 800 }}>{label}</Typography>
                <Chip size="small" label="Live unavailable" sx={{ color: "#FFC79C", bgcolor: "#392A27" }} />
                <RouterLink to={path} state={stops.length >= 2 ? {origin:stops[0].city || stops[0].name,destination:stops[stops.length-1].city || stops[stops.length-1].name} : undefined} style={{ color: "#BCB4FF", fontSize: 12 }}>Check options ↗</RouterLink>
              </Box>)}
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}


const searchFieldSx = {
  "& .MuiOutlinedInput-root": {
    color: "#fff",
    borderRadius: 2,
    background: "#0C121D",
    "& fieldset": { borderColor: "#2A3441" },
    "&:hover fieldset": { borderColor: "#7768FF" },
    "&.Mui-focused fieldset": { borderColor: "#8B7FFF" },
  },
  "& input::placeholder": { color: "#7F8A9E", opacity: 1 },
};


export default Explore;
