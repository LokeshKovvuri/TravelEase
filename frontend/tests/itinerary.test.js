import { test } from "node:test";
import assert from "node:assert/strict";
import { addStop, moveStop, straightLineKm, itineraryDistance } from "../src/data/itinerary.js";
const delhi={name:"India Gate",lat:28.6129,lng:77.2295};
const agra={name:"Taj Mahal",lat:27.1751,lng:78.0421};
const jaipur={name:"Hawa Mahal",lat:26.9239,lng:75.8267};
test("distance is symmetric, zero for the same point, and plausible",()=>{
  assert.equal(straightLineKm(delhi,delhi),0);
  assert.equal(straightLineKm(delhi,agra),straightLineKm(agra,delhi));
  assert.ok(straightLineKm(delhi,agra)>160 && straightLineKm(delhi,agra)<200);
});
test("itinerary total follows stop order",()=>{
  const stops=[delhi,agra,jaipur];
  assert.equal(itineraryDistance(stops),straightLineKm(delhi,agra)+straightLineKm(agra,jaipur));
  assert.notEqual(itineraryDistance(moveStop(stops,1,1)),itineraryDistance(stops));
  assert.deepEqual(stops,[delhi,agra,jaipur]);
});
test("duplicate and malformed stops are rejected, max 12, invalid moves no-op",()=>{
  const stops=[delhi];assert.equal(addStop(stops,delhi),stops);
  assert.equal(addStop(stops,{name:"bad",lat:NaN,lng:0}),stops);
  assert.equal(moveStop(stops,0,-1),stops);
  assert.equal(addStop(Array.from({length:12},(_,i)=>({...delhi,name:String(i)})),agra).length,12);
});

test("directions handoff encodes only valid coordinates and allowed travel modes", async () => {
  const { directionsUrl, ROUTE_MODES } = await import("../src/data/itinerary.js");
  for (const [mode] of ROUTE_MODES) {
    const url = new URL(directionsUrl(delhi, agra, mode));
    assert.equal(url.origin, "https://www.google.com");
    assert.equal(url.pathname, "/maps/dir/");
    assert.equal(url.searchParams.get("api"), "1");
    assert.equal(url.searchParams.get("origin"), "28.6129,77.2295");
    assert.equal(url.searchParams.get("destination"), "27.1751,78.0421");
    assert.equal(url.searchParams.get("travelmode"), mode);
  }
  assert.equal(directionsUrl(delhi, agra, "invalid"), null);
  assert.equal(directionsUrl({lat: 91, lng: 1}, agra, "driving"), null);
  assert.equal(directionsUrl(delhi, {lat: NaN, lng: 1}, "driving"), null);
  assert.equal(directionsUrl(null, agra, "driving"), null);
});
