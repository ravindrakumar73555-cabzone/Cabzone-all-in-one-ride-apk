import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocationPoint } from '../types';
import { Crosshair, Route, ZoomIn } from 'lucide-react';

interface ActiveMapProps {
  pickup: LocationPoint;
  drop?: LocationPoint | null;
  onSelectMapLocation?: (point: { lat: number; lng: number }) => void;
}

interface NearbyVehicle {
  id: string;
  type: 'cab' | 'auto';
  lat: number;
  lng: number;
  bearing: number;
  speed: number;
}

interface RouteStats {
  distanceKm: number;
  durationMin: number;
  viaName: string;
}

export const ActiveMap: React.FC<ActiveMapProps> = ({
  pickup,
  drop,
  onSelectMapLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const vehiclesLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const nearbyVehiclesRef = useRef<NearbyVehicle[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const activeAbortCtrlRef = useRef<AbortController | null>(null);
  const cachedRouteBoundsRef = useRef<L.LatLngBounds | null>(null);

  const [routeStats, setRouteStats] = useState<RouteStats | null>(null);

  useEffect(() => {
    const vehicles: NearbyVehicle[] = [
      { id: 'v1', type: 'auto', lat: pickup.lat + 0.0031, lng: pickup.lng - 0.0024, bearing: 45, speed: 0.00007 },
      { id: 'v2', type: 'cab', lat: pickup.lat - 0.0022, lng: pickup.lng + 0.0031, bearing: 120, speed: 0.00009 },
      { id: 'v3', type: 'auto', lat: pickup.lat + 0.0016, lng: pickup.lng + 0.0038, bearing: 210, speed: 0.00006 },
      { id: 'v4', type: 'cab', lat: pickup.lat - 0.0038, lng: pickup.lng - 0.0018, bearing: 330, speed: 0.00008 },
      { id: 'v5', type: 'cab', lat: pickup.lat + 0.0042, lng: pickup.lng + 0.0014, bearing: 90, speed: 0.0001 },
    ];
    nearbyVehiclesRef.current = vehicles;
  }, [pickup.lat, pickup.lng]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [pickup.lat, pickup.lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    // Original OpenStreetMap tiles
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true,
      className: 'map-tiles-filter',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const routeGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);
    const vehiclesGroup = L.layerGroup().addTo(map);

    routeLayerGroupRef.current = routeGroup;
    markersLayerRef.current = markersGroup;
    vehiclesLayerRef.current = vehiclesGroup;
    mapInstanceRef.current = map;

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (onSelectMapLocation) {
        onSelectMapLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    });

    const timer1 = setTimeout(() => map.invalidateSize(), 120);
    const timer2 = setTimeout(() => map.invalidateSize(), 450);

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    const routeGroup = routeLayerGroupRef.current;
    if (!map || !markersGroup || !routeGroup) return;

    if (activeAbortCtrlRef.current) {
      activeAbortCtrlRef.current.abort();
      activeAbortCtrlRef.current = null;
    }

    markersGroup.clearLayers();
    routeGroup.clearLayers();
    cachedRouteBoundsRef.current = null;

    const pickupHtml = `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px;">
        <div style="position: absolute; width: 38px; height: 38px; border-radius: 9999px; background: rgba(140, 232, 14, 0.45); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="width: 30px; height: 30px; border-radius: 9999px; background: #080d19; border: 2.5px solid #8ce80e; box-shadow: 0 0 16px rgba(140, 232, 14, 0.8); display: flex; align-items: center; justify-content: center; font-size: 15px;">
          🟢
        </div>
      </div>
    `;
    const pickupIcon = L.divIcon({
      html: pickupHtml,
      className: 'custom-pickup-marker',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });

    L.marker([pickup.lat, pickup.lng], { icon: pickupIcon })
      .bindPopup(`
        <div style="color: #080d19; font-family: sans-serif; font-size: 12px; line-height: 1.4;">
          <b style="color: #15803d;">📍 Pickup Location:</b><br/>
          <span>${pickup.name}</span>
        </div>
      `)
      .addTo(markersGroup);

    if (!drop) {
      setRouteStats(null);
      map.setView([pickup.lat, pickup.lng], 14, { animate: true });
      map.invalidateSize();
      return;
    }

    const dropHtml = `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px;">
        <div style="position: absolute; width: 38px; height: 38px; border-radius: 9999px; background: rgba(244, 63, 94, 0.35); animation: pulse 2s infinite;"></div>
        <div style="width: 30px; height: 30px; border-radius: 9999px; background: #080d19; border: 2.5px solid #f43f5e; box-shadow: 0 0 16px rgba(244, 63, 94, 0.8); display: flex; align-items: center; justify-content: center; font-size: 15px;">
          🏁
        </div>
      </div>
    `;
    const dropIcon = L.divIcon({
      html: dropHtml,
      className: 'custom-drop-marker',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });

    L.marker([drop.lat, drop.lng], { icon: dropIcon })
      .bindPopup(`
        <div style="color: #080d19; font-family: sans-serif; font-size: 12px; line-height: 1.4;">
          <b style="color: #be123c;">🏁 Drop Destination:</b><br/>
          <span>${drop.name}</span>
        </div>
      `)
      .addTo(markersGroup);

    const drawPolylineRoute = (
      latlngs: [number, number][],
      distanceKm: number,
      durationMin: number,
      viaName: string
    ) => {
      routeGroup.clearLayers();

      L.polyline(latlngs, {
        color: '#8ce80e',
        weight: 10,
        opacity: 0.28,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeGroup);

      L.polyline(latlngs, {
        color: '#050a14',
        weight: 6,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeGroup);

      L.polyline(latlngs, {
        color: '#8ce80e',
        weight: 4,
        opacity: 1,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeGroup);

      L.polyline(latlngs, {
        color: '#ffffff',
        weight: 2,
        opacity: 0.85,
        dashArray: '8, 16',
        className: 'route-animated-dash',
      }).addTo(routeGroup);

      const bounds = L.latLngBounds(latlngs);
      cachedRouteBoundsRef.current = bounds;
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 15, animate: true });
      setRouteStats({ distanceKm, durationMin, viaName });
    };

    const createCurvedFallbackPath = () => {
      const pLat = pickup.lat;
      const pLng = pickup.lng;
      const dLat = drop.lat;
      const dLng = drop.lng;

      const approxDistKm = Number(
        Math.hypot((dLat - pLat) * 111, (dLng - pLng) * 111 * Math.cos((pLat * Math.PI) / 180)).toFixed(1)
      );
      const approxDurationMin = Math.max(3, Math.round(approxDistKm * 2.2));

      const latlngs: [number, number][] = [
        [pLat, pLng],
        [pLat + (dLat - pLat) * 0.33 + 0.0018, pLng + (dLng - pLng) * 0.33 - 0.0022],
        [pLat + (dLat - pLat) * 0.66 - 0.0012, pLng + (dLng - pLng) * 0.66 + 0.0016],
        [dLat, dLng],
      ];

      drawPolylineRoute(latlngs, approxDistKm, approxDurationMin, 'Main Road Corridor');
    };

    const abortCtrl = new AbortController();
    activeAbortCtrlRef.current = abortCtrl;

    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${pickup.lng},${pickup.lat};${drop.lng},${drop.lat}?overview=full&geometries=geojson`;

    fetch(osrmUrl, { signal: abortCtrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error('OSRM routing request failed');
        return res.json();
      })
      .then((data) => {
        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const rawCoords = route.geometry.coordinates as [number, number][];
          const latlngs: [number, number][] = rawCoords.map((coord) => [coord[1], coord[0]]);
          const distanceKm = Number((route.distance / 1000).toFixed(1));
          const durationMin = Math.max(1, Math.round(route.duration / 60));
          const via = route.legs?.[0]?.summary?.trim() || 'Fastest Arterial Route';
          drawPolylineRoute(latlngs, distanceKm, durationMin, via);
        } else {
          createCurvedFallbackPath();
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        createCurvedFallbackPath();
      });

    map.invalidateSize();

    return () => {
      if (activeAbortCtrlRef.current) activeAbortCtrlRef.current.abort();
    };
  }, [pickup.lat, pickup.lng, pickup.name, drop?.lat, drop?.lng, drop?.name]);

  useEffect(() => {
    let active = true;
    const animateVehicles = () => {
      const vehiclesGroup = vehiclesLayerRef.current;
      if (!vehiclesGroup || !active) return;

      vehiclesGroup.clearLayers();
      nearbyVehiclesRef.current.forEach((veh) => {
        veh.lat += Math.cos((veh.bearing * Math.PI) / 180) * veh.speed;
        veh.lng += Math.sin((veh.bearing * Math.PI) / 180) * veh.speed;

        const dist = Math.hypot(veh.lat - pickup.lat, veh.lng - pickup.lng);
        if (dist > 0.012) {
          veh.bearing = (veh.bearing + 180 + (Math.random() * 40 - 20)) % 360;
        } else {
          veh.bearing = (veh.bearing + (Math.random() * 8 - 4)) % 360;
        }

        const iconSymbol = veh.type === 'auto' ? '🛺' : '🚗';
        const colorBorder = veh.type === 'auto' ? '#facc15' : '#8ce80e';

        const vehicleHtml = `
          <div style="transform: rotate(${Math.round(veh.bearing)}deg); transition: transform 0.4s ease; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; cursor: pointer;">
            <div style="width: 28px; height: 28px; border-radius: 9999px; background: #080d19; border: 2px solid ${colorBorder}; box-shadow: 0 0 10px ${colorBorder}; display: flex; align-items: center; justify-content: center; font-size: 14px;">
              ${iconSymbol}
            </div>
          </div>
        `;
        const vIcon = L.divIcon({
          html: vehicleHtml,
          className: 'live-veh-marker',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        L.marker([veh.lat, veh.lng], { icon: vIcon }).addTo(vehiclesGroup);
      });

      animationFrameRef.current = window.setTimeout(animateVehicles, 1000);
    };

    animationFrameRef.current = window.setTimeout(animateVehicles, 500);
    return () => {
      active = false;
      if (animationFrameRef.current) clearTimeout(animationFrameRef.current);
    };
  }, [pickup.lat, pickup.lng]);

  const handleRecenter = () => {
    if (!mapInstanceRef.current) return;
    if (drop && cachedRouteBoundsRef.current) {
      mapInstanceRef.current.fitBounds(cachedRouteBoundsRef.current, {
        padding: [55, 55],
        maxZoom: 15,
        animate: true,
      });
    } else {
      mapInstanceRef.current.setView([pickup.lat, pickup.lng], 15, { animate: true });
    }
    mapInstanceRef.current.invalidateSize();
  };

  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[320px] overflow-hidden bg-[#080d19] border-b border-slate-800">
      <div ref={mapContainerRef} className="w-full h-full absolute inset-0 z-10" />

      {/* Original compact 2-option HUD */}
      <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1.5 pointer-events-none">
        <div className="bg-[#080d19]/90 backdrop-blur-md border border-slate-700/80 rounded-lg px-2 py-0.5 sm:px-2.5 sm:py-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-200 shadow-md pointer-events-auto">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8ce80e] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8ce80e]"></span>
          </span>
          <span className="font-semibold text-white tracking-tight">5 Cabs & Autos Online</span>
        </div>

        {drop && routeStats ? (
          <div className="bg-[#080d19]/90 backdrop-blur-md border border-[#8ce80e]/40 rounded-lg px-2 py-0.5 sm:px-2.5 sm:py-1 shadow-md flex items-center gap-1.5 text-[10px] sm:text-[11px] pointer-events-auto">
            <Route className="w-3 h-3 text-[#8ce80e] shrink-0" />
            <div className="flex items-center gap-1 font-medium">
              <span className="font-mono-num font-bold text-[#8ce80e]">{routeStats.distanceKm} km</span>
              <span className="text-slate-500">•</span>
              <span className="text-white font-semibold">~{routeStats.durationMin} min</span>
            </div>
          </div>
        ) : (
          <div className="bg-[#080d19]/90 backdrop-blur-md border border-slate-700/80 rounded-lg px-2 py-0.5 sm:px-2.5 sm:py-1 shadow-md flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-300 pointer-events-auto">
            <span className="text-[11px]">⚡</span>
            <span className="font-medium text-slate-200">
              पास में: <strong className="text-[#8ce80e] font-semibold">ऑटो ~2 min</strong>
            </span>
          </div>
        )}
      </div>

      {/* Map Control Actions */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-2">
        <button
          onClick={handleRecenter}
          className="p-2.5 rounded-xl bg-[#080d19]/95 hover:bg-slate-800 border border-slate-700 hover:border-[#8ce80e] text-slate-200 hover:text-[#8ce80e] shadow-xl transition-all cursor-pointer"
          title={drop ? 'Fit Entire Route to Screen' : 'Re-center Map'}
        >
          {drop ? <ZoomIn className="w-4 h-4" /> : <Crosshair className="w-4 h-4" />}
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#080d19] to-transparent pointer-events-none z-20" />
    </div>
  );
};
