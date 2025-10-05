import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import ImageLayer from 'ol/layer/Image';
import OSM from 'ol/source/OSM';
import ImageStatic from 'ol/source/ImageStatic';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import Draw from 'ol/interaction/Draw';
import { Style, Stroke, Fill, Circle as CircleStyle } from 'ol/style';


const imageExtent = [-180, -90, 180, 90]; // World extent in lon/lat (EPSG:4326)

export default function GlobalAerosolMap() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [lat, setLat] = useState("0");
  const [lon, setLon] = useState("0");
  const [mouseCoords, setMouseCoords] = useState({ lat: 0, lon: 0 });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);

  // Annotation state
  const [drawType, setDrawType] = useState('None');
  const drawInteractionRef = useRef(null);
  const vectorSourceRef = useRef(new VectorSource());


  // Function to get image URL based on selected date
  const getImageUrl = (date) => {
    // In a real implementation, this would check for date-specific files like:
    // aerosol_2025-10-03.png or PACE_OCI.20251003.png
    // For now, we use the same base image but vary visualization parameters
    return 'global_aerosol.png';
  };

  // Function to update map layer when date changes
  const updateMapLayer = (date) => {
    if (mapInstance.current) {
      const layers = mapInstance.current.getLayers();
      
      // Remove existing aerosol layer (assume it's at index 1)
      if (layers.getLength() > 1) {
        layers.removeAt(1);
      }
      
      // Add new aerosol layer with full opacity (no visualization tricks)
      const newRasterLayer = new ImageLayer({
        source: new ImageStatic({
          url: getImageUrl(date),
          imageExtent: imageExtent,
          projection: 'EPSG:4326',
        }),
        opacity: 1,
      });
      
      // Add the new layer
      layers.insertAt(1, newRasterLayer);
    }
  };

  // Setup map and annotation layer
  useEffect(() => {
    if (!mapInstance.current) {
      const rasterLayer = new ImageLayer({
        source: new ImageStatic({
          url: 'global_aerosol.png',
          imageExtent: imageExtent,
          projection: 'EPSG:4326',
        }),
        opacity: 0.2,
      });

      // Annotation vector layer with subtle style
      const vectorLayer = new VectorLayer({
        source: vectorSourceRef.current,
        style: feature => {
          const type = feature.getGeometry().getType();
          if (type === 'Point') {
            return new Style({
              image: new CircleStyle({
                radius: 5,
                fill: new Fill({ color: 'rgba(0, 153, 255, 0.5)' }),
                stroke: new Stroke({ color: '#0099ff', width: 2 }),
              }),
            });
          }
          return new Style({
            stroke: new Stroke({
              color: '#0099ff',
              width: 2,
            }),
            fill: new Fill({
              color: 'rgba(0, 153, 255, 0.15)', // much lighter and more transparent
            }),
          });
        },
      });

      mapInstance.current = new Map({
        target: mapRef.current,
        layers: [
          new TileLayer({
            source: new OSM(),
          }),
          rasterLayer,
          vectorLayer,
        ],
        view: new View({
          projection: 'EPSG:4326',
          center: [0, 0],
          zoom: 2,
        }),
      });

      // Add mouse move listener for coordinate display
      mapInstance.current.on('pointermove', (evt) => {
        const coordinate = evt.coordinate;
        // Since we're using EPSG:4326, coordinates are already in lon/lat
        if (coordinate && coordinate.length >= 2) {
          const [lonCoord, latCoord] = coordinate;
          // Ensure coordinates are within valid ranges
          if (lonCoord >= -180 && lonCoord <= 180 && latCoord >= -90 && latCoord <= 90) {
            setMouseCoords({
              lat: latCoord.toFixed(4),
              lon: lonCoord.toFixed(4)
            });
          }
        }
      });
    }
  }, []);

  // Handle annotation tool changes
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Remove previous draw interaction
    if (drawInteractionRef.current) {
      map.removeInteraction(drawInteractionRef.current);
      drawInteractionRef.current = null;
    }

    if (drawType !== 'None') {
      const draw = new Draw({
        source: vectorSourceRef.current,
        type: drawType,
      });
      map.addInteraction(draw);
      drawInteractionRef.current = draw;
    }
  }, [drawType]);

  // Handle date selection change
  const handleDateChange = (newDate) => {
    setIsLoading(true);
    setSelectedDate(newDate);
    updateMapLayer(newDate);
    setTimeout(() => setIsLoading(false), 500); // Simulate loading
  };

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

  // Clear all annotations and remove draw interaction if active
  const handleClearAnnotations = () => {
    const map = mapInstance.current;
    // Remove draw interaction if active
    if (drawInteractionRef.current) {
      map.removeInteraction(drawInteractionRef.current);
      drawInteractionRef.current = null;
    }
    vectorSourceRef.current.clear();
    // Restore draw interaction if drawType is not 'None'
    if (drawType !== 'None') {
      const draw = new Draw({
        source: vectorSourceRef.current,
        type: drawType,
      });
      map.addInteraction(draw);
      drawInteractionRef.current = draw;
    }
  };

  // Zoom in/out handlers
  const handleZoomIn = () => {
    const map = mapInstance.current;
    if (map) {
      const view = map.getView();
      view.setZoom(view.getZoom() + 1);
    }
  };
  const handleZoomOut = () => {
    const map = mapInstance.current;
    if (map) {
      const view = map.getView();
      view.setZoom(view.getZoom() - 1);
    }
  };

  // Floating panel styles
  const panelStyle = {
    position: 'fixed',
    top: 30,
    left: 20,
    zIndex: 1000,
    background: 'rgba(255,255,255,0.97)',
    borderRadius: 10,
    boxShadow: '0 2px 12px rgba(0,0,0,0.10)',
    padding: 18,
    minWidth: 220,
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
    border: '1px solid #b3d1f7'
  };

  const iconButtonStyle = {
    background: '#e8f4fd',
    border: '1px solid #b3d1f7',
    borderRadius: 6,
    padding: '7px 12px',
    margin: '2px 0',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: 15,
    display: 'flex',
    alignItems: 'center',
    gap: 7
  };

  return (
    <div>
      {/* Floating Left Panel */}
      <div style={panelStyle}>
        {/* Date Picker */}
        <div>
          <label style={{ fontWeight: 'bold', fontSize: 14 }}>
            <span role="img" aria-label="calendar"></span> Date:
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              min="2020-01-01"
              max={new Date().toISOString().split('T')[0]}
              style={{
                marginLeft: 8,
                padding: '4px 8px',
                borderRadius: 4,
                border: '1px solid #ccc',
                fontSize: 14
              }}
            />
          </label>
          <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
            <button
              style={iconButtonStyle}
              title="Previous Day"
              onClick={() => {
                const currentDate = new Date(selectedDate);
                currentDate.setDate(currentDate.getDate() - 1);
                handleDateChange(currentDate.toISOString().split('T')[0]);
              }}
            >←</button>
            <button
              style={iconButtonStyle}
              title="Next Day"
              onClick={() => {
                const currentDate = new Date(selectedDate);
                currentDate.setDate(currentDate.getDate() + 1);
                const tomorrow = currentDate.toISOString().split('T')[0];
                const today = new Date().toISOString().split('T')[0];
                if (tomorrow <= today) {
                  handleDateChange(tomorrow);
                }
              }}
            >→</button>
            {isLoading && (
              <span style={{ color: '#0066cc', fontWeight: 'bold', marginLeft: 8 }}>
              </span>
            )}
          </div>
        </div>
        <div>
          <label style={{ fontWeight: 'bold', fontSize: 14 }}>
            <span role="img" aria-label="draw"></span> Annotation:
            <select
              value={drawType}
              onChange={e => setDrawType(e.target.value)}
              style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4 }}
            >
              <option value="None">None</option>
              <option value="Point">Point</option>
              <option value="LineString">Line</option>
              <option value="Polygon">Polygon</option>
            </select>
          </label>
          <button
            style={{ ...iconButtonStyle, marginLeft: 0, marginTop: 8, background: 'beige', border: '1px solid #ffb3b3' }}
            onClick={handleClearAnnotations}
            title="Clear all annotations"
          >
            Clear
          </button>
        </div>
        <form onSubmit={handleZoom} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <label>
            <span role="img" aria-label="lat"></span> Lat:
            <input
              type="number"
              step="0.01"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              style={{ marginLeft: 5, width: 80, borderRadius: 4, border: '1px solid #ccc', padding: '2px 6px' }}
            />
          </label>
          <label>
            <span role="img" aria-label="lon"></span> Lon:
            <input
              type="number"
              step="0.01"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              style={{ marginLeft: 5, width: 80, borderRadius: 4, border: '1px solid #ccc', padding: '2px 6px' }}
            />
          </label>
        </form>
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            style={{ ...iconButtonStyle, background: '#e8f4fd' }}
            onClick={handleZoomIn}
            title="Zoom In"
            type="button"
          >＋</button>
          <button
            style={{ ...iconButtonStyle, background: '#e8f4fd' }}
            onClick={handleZoomOut}
            title="Zoom Out"
            type="button"
          >－</button>
        </div>

        {/* Mouse Position */}
        <div style={{
          backgroundColor: '#f0f0f0',
          padding: '6px 10px',
          borderRadius: '4px',
          border: '1px solid #ccc',
          fontFamily: 'monospace',
          fontSize: '13px',
          marginTop: 8
        }}>
          <strong>Mouse:</strong> <br />
          Lat: {mouseCoords.lat}°, Lon: {mouseCoords.lon}°
        </div>
      </div>

      {/* Map */}
      <div ref={mapRef} style={{ width: '100vw', height: '100vh' }} />
    </div>
  );
}
