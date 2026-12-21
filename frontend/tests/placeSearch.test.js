import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mapPlaceSearch, placeKey } from "../src/data/placeSearch.js";
import { addStop } from "../src/data/itinerary.js";
const index=JSON.parse(readFileSync(new URL("../src/data/geonamesIndia.json",import.meta.url)));
test("India directory genuinely extends curated highlights",()=>{
  assert.ok(index.length>19000);
  for(const q of ["Bengaluru","Mumbai","Tirupati","Bengaluru railway station"]){
    const results=mapPlaceSearch(q,index);
    assert.ok(results.length,q);
    assert.ok(results.some(x=>x.source==="GeoNames"),q);
    assert.ok(results.length<=10);
    assert.ok(results.every(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lng)));
  }
});
test("alias search, clear result and coordinates are distinct",()=>{
  assert.ok(mapPlaceSearch("Bangalore",index).length);
  assert.equal(mapPlaceSearch("Mumbai",index)[0].name,"Mumbai");
  assert.deepEqual(mapPlaceSearch("xyznonexistentzz",index),[]);
  assert.equal(mapPlaceSearch("12.97, 77.59",index)[0].lat,12.97);
  assert.deepEqual(mapPlaceSearch("99, 999",index),[]);
  assert.deepEqual(mapPlaceSearch("a",index),[]);
});
test("same-name places keep separate stable identities",()=>{
  const points=[{id:"geo:1",name:"Same",lat:12,lng:77},{id:"geo:2",name:"Same",lat:13,lng:78}];
  assert.notEqual(placeKey(points[0]),placeKey(points[1]));
  assert.equal(addStop(addStop([],points[0]),points[1]).length,2);
  assert.equal(addStop(points,points[0]).length,2);
});
