import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import ImageLayer from 'ol/layer/Image';
import OSM from 'ol/source/OSM';
import ImageStatic from 'ol/source/ImageStatic';
import { fromLonLat, toLonLat } from 'ol/proj';

const imageExtent = [-180, -90, 180, 90]; // World extent in lon/lat (EPSG:4326)

export default function GlobalAerosolMap() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [lat, setLat] = useState("0");
  const [lon, setLon] = useState("0");

  useEffect(() => {
    if (!mapInstance.current) {
      const rasterLayer = new ImageLayer({
        source: new ImageStatic({
          url: 'global_aerosol.png',  // Place image in public directory
          imageExtent: imageExtent,
          projection: 'EPSG:4326',
        }),
        opacity: 0.2,
      });

      mapInstance.current = new Map({
        target: mapRef.current,
        layers: [
          new TileLayer({
            source: new OSM(),
          }),
          rasterLayer,
        ],
        view: new View({
          projection: 'EPSG:4326',
          center: [0, 0],
          zoom: 2,
        }),
      });
    }
  }, []);

  const handleZoom = (e) => {
    e.preventDefault();
    const map=mapInstance.current;
    if (!map) return;

    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);

    if (
      Number.isFinite(latNum) && Number.isFinite(lonNum) &&
      latNum >= -90 && latNum <= 90 &&
      lonNum >= -180 && lonNum <= 180
    ) {
      map.getView().setCenter([lonNum, latNum]);
      map.getView().setZoom(6);
    } else {
      alert('Please enter valid latitude (-90 to 90) and longitude (-180 to 180)');
    }
  };

  return (
    <div>
      <form onSubmit={handleZoom} style={{ marginBottom: 10 }}>
        <label>
          Latitude:
          <input
            type="number"
            step="0.01"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            style={{ marginLeft: 5, marginRight: 15 }}
          />
        </label>
        <label>
          Longitude:
          <input
            type="number"
            step="0.01"
            value={lon}
            onChange={(e) => setLon(e.target.value)}
            style={{ marginLeft: 5 }}
          />
        </label>
        <button type="submit" style={{ marginLeft: 10 }}>Zoom</button>
      </form>
      <div ref={mapRef} style={{ width: '100%', height: 600 }} />
    </div>
  );
}
