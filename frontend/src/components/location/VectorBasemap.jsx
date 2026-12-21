import { useEffect } from "react";
import { GeoJSON, Pane, useMap } from "react-leaflet";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import land from "../../data/naturalEarthLand.json";

export const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
setWorkerUrl(workerUrl);

const landStyle = { color:"#91AFA9", weight:1, fillColor:"#C9DDD1", fillOpacity:1, interactive:false };

/** A real local overview is always behind the remote vector layer.
 * Failure removes only the vector layer, leaving Leaflet controls, pins, routes
 * and the local overview intact. Retry is user initiated.
 */
export default function VectorBasemap({ attempt, onStatus }) {
  const map = useMap();
  useEffect(() => {
    let active = true, loaded = false, layer, gl, timer, grace, pendingRemoval, canvas;
    function removeLayer() {
      if (gl) { gl.off("load", ready); gl.off("error", resourceError); }
      if (canvas) canvas.removeEventListener("webglcontextlost", fail);
      if (layer && map.hasLayer(layer)) {
        try { map.removeLayer(layer); } catch { /* a failed constructor may have only partially mounted */ }
      }
    }
    function fail() {
      if (!active) return;
      active = false;
      clearTimeout(timer);
      clearTimeout(grace);
      onStatus("fallback");
      // Do not destroy the renderer inside a MapLibre event callback.
      pendingRemoval = setTimeout(removeLayer, 0);
    }
    function resourceError() {
      if (!active) return;
      if (loaded) { onStatus("partial"); return; }
      // A style/tile error can be transient during startup; allow a short recovery.
      if (!grace) grace=setTimeout(()=>{if(!loaded)fail();},3500);
    }
    function ready() {
      if (!active) return;
      loaded=true;
      clearTimeout(timer);
      clearTimeout(grace);
      onStatus("ready");
    }
    onStatus("loading");
    try {
      layer = maplibreGL({ style:OPENFREEMAP_STYLE, interactive:false, attribution:"OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors" });
      layer.addTo(map);
      gl = layer.getMaplibreMap();
      canvas=gl.getCanvas();
      canvas.addEventListener("webglcontextlost", fail);
      gl.on("load", ready);
      gl.on("error", resourceError);
      if (gl.loaded()) ready();
      else timer=setTimeout(fail, 18000);
    } catch { fail(); }
    return () => {
      active=false;
      clearTimeout(timer);
      clearTimeout(grace);
      clearTimeout(pendingRemoval);
      removeLayer();
    };
  }, [map, attempt, onStatus]);
  return <Pane name="tea-overview-land" style={{zIndex:150,pointerEvents:"none"}}>
    <GeoJSON data={land} style={landStyle} interactive={false} />
  </Pane>;
}
