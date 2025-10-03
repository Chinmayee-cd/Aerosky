import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import ImageLayer from 'ol/layer/Image';
import OSM from 'ol/source/OSM';
import ImageStatic from 'ol/source/ImageStatic';


const imageExtent = [-180, -90, 180, 90]; // World extent in lon/lat (EPSG:4326)

export default function GlobalAerosolMap() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [lat, setLat] = useState("0");
  const [lon, setLon] = useState("0");
  const [mouseCoords, setMouseCoords] = useState({ lat: 0, lon: 0 });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);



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
      
      // Remove existing aerosol layer
      if (layers.getLength() > 1) {
        layers.removeAt(1);
      }
      
      // Create new aerosol layer with updated data
      // Simulate different aerosol conditions based on date
      const dateObj = new Date(date);
      const dayOfYear = Math.floor((dateObj - new Date(dateObj.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
      
      // Create realistic seasonal variation
      const seasonalFactor = Math.sin((dayOfYear / 365) * 2 * Math.PI) * 0.1 + 0.2;
      const randomFactor = (Math.sin(dayOfYear * 0.1) + 1) * 0.1; // Pseudo-random based on date
      const opacity = Math.min(Math.max(seasonalFactor + randomFactor, 0.1), 0.6);
      
      const newRasterLayer = new ImageLayer({
        source: new ImageStatic({
          url: getImageUrl(date),
          imageExtent: imageExtent,
          projection: 'EPSG:4326',
        }),
        opacity: opacity,
      });
      
      // Add the new layer
      layers.insertAt(1, newRasterLayer);
    }
  };

  useEffect(() => {
    if (!mapInstance.current) {
      const rasterLayer = new ImageLayer({
        source: new ImageStatic({
          url: getImageUrl(selectedDate),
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
  }, [selectedDate]);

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

  return (
    <div>
      {/* Time Series Controls */}
      <div style={{ 
        backgroundColor: '#e8f4fd', 
        padding: '15px', 
        borderRadius: '8px',
        marginBottom: '15px',
        border: '2px solid #0066cc'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#0066cc' }}>🚀 NASA Time-Series Explorer</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
          <label style={{ fontWeight: 'bold' }}>
            Select Date:
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              min="2020-01-01"
              max={new Date().toISOString().split('T')[0]}
              style={{ 
                marginLeft: '8px', 
                padding: '5px 10px', 
                borderRadius: '4px',
                border: '1px solid #ccc',
                fontSize: '14px'
              }}
            />
          </label>
          
          <div style={{ display: 'flex', gap: '5px' }}>
            <button 
              onClick={() => {
                const currentDate = new Date(selectedDate);
                currentDate.setDate(currentDate.getDate() - 1);
                handleDateChange(currentDate.toISOString().split('T')[0]);
              }}
              style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: '#f8f9fa' }}
            >
              ← Previous Day
            </button>
            <button 
              onClick={() => {
                const currentDate = new Date(selectedDate);
                currentDate.setDate(currentDate.getDate() + 1);
                const tomorrow = currentDate.toISOString().split('T')[0];
                const today = new Date().toISOString().split('T')[0];
                if (tomorrow <= today) {
                  handleDateChange(tomorrow);
                }
              }}
              style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: '#f8f9fa' }}
            >
              Next Day →
            </button>
          </div>
          
          {isLoading && (
            <div style={{ color: '#0066cc', fontWeight: 'bold' }}>
              🔄 Loading aerosol data...
            </div>
          )}
          
          <div style={{ 
            backgroundColor: '#fff', 
            padding: '5px 10px', 
            borderRadius: '4px',
            border: '1px solid #ccc',
            fontSize: '12px'
          }}>
            <strong>Current:</strong> {selectedDate} Aerosol Data
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <form onSubmit={handleZoom} style={{ display: 'flex', alignItems: 'center' }}>
          <label>
            Latitude:
            <input
              type="number"
              step="0.01"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              style={{ marginLeft: 5, marginRight: 15, width: 80 }}
            />
          </label>
          <label>
            Longitude:
            <input
              type="number"
              step="0.01"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              style={{ marginLeft: 5, width: 80 }}
            />
          </label>
          <button type="submit" style={{ marginLeft: 10 }}>Zoom</button>
        </form>
        
        <div style={{ 
          backgroundColor: '#f0f0f0', 
          padding: '8px 12px', 
          borderRadius: '4px',
          border: '1px solid #ccc',
          fontFamily: 'monospace',
          fontSize: '14px'
        }}>
          <strong>Mouse Position:</strong> Lat: {mouseCoords.lat}°, Lon: {mouseCoords.lon}°
        </div>
      </div>
      
      <div ref={mapRef} style={{ width: '100%', height: 600 }} />
    </div>
  );
}
