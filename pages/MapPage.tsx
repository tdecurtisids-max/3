import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: markerIcon2x, iconUrl: markerIcon, shadowUrl: markerShadow });

const MapPage = () => {
  const { cameras } = useApp();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  const validCameras = cameras.filter(c => c.latitud && c.longitud);

  useEffect(() => {
    if (!mapRef.current || validCameras.length === 0) return;
    if (mapInstance.current) mapInstance.current.remove();

    const map = L.map(mapRef.current).setView([validCameras[0].latitud!, validCameras[0].longitud!], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);

    validCameras.forEach(cam => {
      L.marker([cam.latitud!, cam.longitud!])
        .addTo(map)
        .bindPopup(`<strong>${cam.codigo}</strong><br/>${cam.domicilio}<br/><small>${cam.estado}</small>`);
    });

    mapInstance.current = map;
    return () => { map.remove(); mapInstance.current = null; };
  }, [validCameras]);

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-foreground mb-1">Mapa de Cámaras</h1>
      <p className="text-sm text-muted-foreground mb-4">{validCameras.length} cámaras en el mapa.</p>
      <div ref={mapRef} className="h-[calc(100vh-10rem)] w-full rounded-xl border border-border" />
    </Layout>
  );
};

export default MapPage;
