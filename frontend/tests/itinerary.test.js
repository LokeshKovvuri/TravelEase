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
