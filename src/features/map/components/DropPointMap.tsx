'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Coordinates } from '@/lib/geo';
import { DEFAULT_MAP_CENTER } from '@/features/map/map-utils';
import type { DropPointWithDistance } from '@/features/map/types';

export interface DropPointMapProps {
  points: DropPointWithDistance[];
  selectedId: string | null;
  userLocation: Coordinates | null;
  onSelectPoint: (id: string) => void;
}

function createPinIcon(isSelected: boolean, isVerified: boolean, isReference: boolean): L.DivIcon {
  const size = isSelected ? 34 : 26;
  const bg = isReference
    ? isSelected
      ? '#64748b'
      : '#94a3b8'
    : isVerified
      ? isSelected
        ? '#b7e04a'
        : '#1b5e3f'
      : isSelected
        ? '#d97706'
        : '#b45309';
  const ring = isSelected
    ? isReference
      ? '0 0 0 4px rgba(100, 116, 139, 0.3)'
      : isVerified
        ? '0 0 0 4px rgba(22, 163, 74, 0.25)'
        : '0 0 0 4px rgba(217, 119, 6, 0.25)'
    : '0 2px 6px rgba(0, 0, 0, 0.25)';

  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;box-shadow:${ring};"><span style="width:8px;height:8px;border-radius:9999px;background:#ffffff;"></span></span>`,
  });
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:#0284c7;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(2, 132, 199, 0.25);"></span>`,
  });
}

function buildPopupElement(point: DropPointWithDistance): HTMLElement {
  const container = document.createElement('div');
  container.style.minWidth = '160px';

  const title = document.createElement('strong');
  title.style.display = 'block';
  title.style.fontSize = '13px';
  title.style.color = '#12211a';
  title.textContent = point.name;
  container.appendChild(title);

  const status = document.createElement('span');
  status.style.display = 'inline-block';
  status.style.marginTop = '4px';
  status.style.padding = '2px 8px';
  status.style.borderRadius = '9999px';
  status.style.fontSize = '11px';
  status.style.fontWeight = '600';
  const isReference = point.kind === 'reference';
  status.style.backgroundColor = isReference ? '#cbd5e1' : point.verified ? '#a3e635' : '#c26a4a';
  status.style.color = isReference ? '#1e293b' : point.verified ? '#12211a' : '#3a1512';
  status.textContent = isReference
    ? 'Fasilitas referensi'
    : point.verified
      ? 'Terverifikasi'
      : 'Belum terverifikasi';
  container.appendChild(status);

  if (isReference) {
    const note = document.createElement('span');
    note.style.display = 'block';
    note.style.marginTop = '4px';
    note.style.fontSize = '11px';
    note.style.color = '#4e5b52';
    note.textContent = 'Bukan lokasi setor warga.';
    container.appendChild(note);
  }

  if (point.address) {
    const addr = document.createElement('span');
    addr.style.display = 'block';
    addr.style.marginTop = '4px';
    addr.style.fontSize = '12px';
    addr.style.color = '#4e5b52';
    addr.textContent = point.address;
    container.appendChild(addr);
  }

  return container;
}

/** Interactive OpenStreetMap view powered by Leaflet for drop point discovery. */
export default function DropPointMap({
  points,
  selectedId,
  userLocation,
  onSelectPoint,
}: DropPointMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const hasFittedBoundsRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    const markersById = markersByIdRef.current;
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markersById.clear();
      hasFittedBoundsRef.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    const boundsPoints: L.LatLngExpression[] = [];

    for (const point of points) {
      const isSelected = point.id === selectedId;
      const marker = L.marker([point.lat, point.lng], {
        icon: createPinIcon(isSelected, point.verified, point.kind === 'reference'),
        title: point.name,
      });

      marker.bindPopup(buildPopupElement(point));
      marker.on('click', () => {
        onSelectPoint(point.id);
      });
      marker.addTo(layer);
      markersByIdRef.current.set(point.id, marker);
      boundsPoints.push([point.lat, point.lng]);
    }

    if (userLocation) {
      const userMarker = L.marker([userLocation.lat, userLocation.lng], {
        icon: createUserLocationIcon(),
        title: 'Lokasi Kamu',
      });
      userMarker.bindPopup('Lokasi kamu saat ini');
      userMarker.addTo(layer);
      boundsPoints.push([userLocation.lat, userLocation.lng]);
    }

    if (!hasFittedBoundsRef.current && boundsPoints.length > 0) {
      if (boundsPoints.length === 1) {
        map.setView(boundsPoints[0], 14);
      } else {
        map.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40], maxZoom: 15 });
      }
      hasFittedBoundsRef.current = true;
    }
  }, [points, selectedId, userLocation, onSelectPoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;

    const selectedPoint = points.find((item) => item.id === selectedId);
    const marker = markersByIdRef.current.get(selectedId);
    if (selectedPoint) {
      map.panTo([selectedPoint.lat, selectedPoint.lng], { animate: true });
    }
    if (marker) {
      marker.openPopup();
    }
  }, [selectedId, points]);

  return (
    <div
      ref={containerRef}
      aria-label="Peta titik pengumpulan sampah daur ulang"
      className="h-[340px] w-full rounded-xl border border-outline-variant bg-surface-low sm:h-[420px] lg:h-[540px]"
    />
  );
}
