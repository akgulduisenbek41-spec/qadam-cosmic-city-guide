import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { LocateFixed, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEMO_MARKERS, KYZYLORDA_CENTER, MAP_MODES, type MapMode, type Place } from './map-data';
maplibregl.setWorkerUrl(workerUrl);
function mapToken(name: string) {
  const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return 'transparent';
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${r},${g},${b})`;
}

export default function CityMap({ mode, mapStyle, destination, onSelect }: { mode: MapMode; mapStyle: string; destination: Place | null; onSelect: (place: Place) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const styleRef = useRef(mapStyle);
  styleRef.current = mapStyle;
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const selectedMarker = useRef<maplibregl.Marker | null>(null);
  const [status, setStatus] = useState('Карта жүктелуде…');
  const [locationMessage, setLocationMessage] = useState('');
  useEffect(() => {
    if (!container.current) return;
    const map = new maplibregl.Map({ container: container.current, style: 'https://tiles.openfreemap.org/styles/dark', center: KYZYLORDA_CENTER, zoom: 13.2, attributionControl: { compact: true }, ...MAP_MODES[mode] });
    mapRef.current = map;
    map.on('load', () => setStatus('Қызылорда'));
    map.on('error', () => setStatus('Картаны жүктеу қатесі'));
    map.on('style.load', () => {
      if (map.getLayer('building-3d')) return;
      const layers = map.getStyle().layers;
      const building = layers?.find(layer => layer.type === 'fill' && layer['source-layer'] === 'building');
      if (building && building.type === 'fill') {
        map.addLayer({ id: 'building-3d', type: 'fill-extrusion', source: building.source, 'source-layer': 'building', minzoom: 12, paint: { 'fill-extrusion-color': mapToken('--map-building'), 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': 0.75 } });
      }
      for (const layer of map.getStyle().layers ?? []) {
        if (layer.type === 'line' && (layer.id.includes('road') || layer.id.includes('highway')) && !layer.id.includes('label') && styleRef.current === 'neon') {
          map.setPaintProperty(layer.id, 'line-color', mapToken(layer.id.includes('major') || layer.id.includes('primary') ? '--map-road-major' : '--map-road'));
        }
      }
    });
    const markers = DEMO_MARKERS.map(item => {
      const el = document.createElement('button');
      el.className = `map-pin pin-${item.type}`;
      el.setAttribute('aria-label', item.title);
      el.textContent = item.icon;
      const popup = new maplibregl.Popup({ offset: 25, closeButton: true }).setText(`${item.title} — ${item.detail}`);
      return new maplibregl.Marker({ element: el }).setLngLat(item.coordinates).setPopup(popup).addTo(map);
    });
    map.on('click', event => {
      if ((event.originalEvent.target as HTMLElement).closest('.map-pin')) return;
      selectRef.current({ name: 'Таңдалған орын', coordinates: [event.lngLat.lng, event.lngLat.lat] });
    });
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(container.current);
    return () => { observer.disconnect(); markers.forEach(marker => marker.remove()); map.remove(); mapRef.current = null; };
  }, []);
  useEffect(() => { mapRef.current?.easeTo({ ...MAP_MODES[mode], duration: 900 }); }, [mode]);
  useEffect(() => { if (mapRef.current) mapRef.current.setStyle(`https://tiles.openfreemap.org/styles/${mapStyle === 'light' ? 'positron' : 'dark'}`); }, [mapStyle]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !destination) return;
    selectedMarker.current?.remove();
    const el = document.createElement('div'); el.className = 'selected-pin';
    selectedMarker.current = new maplibregl.Marker({ element: el }).setLngLat(destination.coordinates).addTo(map);
    map.flyTo({ center: destination.coordinates, zoom: 14.5, essential: true });
  }, [destination]);
  function locate() {
    if (!navigator.geolocation) { setLocationMessage('Геолокация қолжетімсіз'); return; }
    navigator.geolocation.getCurrentPosition(position => {
      selectRef.current({ name: 'Менің орным', coordinates: [position.coords.longitude, position.coords.latitude] });
      setLocationMessage('');
    }, () => setLocationMessage('Орныңызға рұқсат беріңіз'));
  }
  return <div className="map-surface"><div ref={container} className="map-canvas" aria-label="Қызылорданың интерактивті картасы" />
    <div className="map-zoom"><Button variant="mapControl" size="icon" aria-label="Жақындату" onClick={() => mapRef.current?.zoomIn()}><Plus /></Button><span /><Button variant="mapControl" size="icon" aria-label="Алыстату" onClick={() => mapRef.current?.zoomOut()}><Minus /></Button></div>
    <Button variant="mapControl" size="icon" className="location-control" aria-label="Менің орным" onClick={locate}><LocateFixed /></Button>
    <div className="live-label"><i /> LIVE <span>· {status}</span></div>
    <div className="map-demo">Белгілер — үлгі деректер</div>
    {locationMessage && <div className="location-message" role="status">{locationMessage}</div>}
  </div>;
}
