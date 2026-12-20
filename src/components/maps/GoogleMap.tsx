'use client';

/// <reference types="@types/google.maps" />

import { useEffect, useRef, useState, useCallback } from 'react';
import { APIProvider, Map, Marker, Polygon, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import type { MapMouseEvent } from '@vis.gl/react-google-maps';
import { cn } from '@/lib/utils';

type GoogleMapType = google.maps.Map;
type DrawingManager = google.maps.drawing.DrawingManager;
type GooglePolygon = google.maps.Polygon;
type LatLng = google.maps.LatLng;

declare global {
  interface Window {
    google: typeof google;
  }
}

interface Coordinates {
  lat: number;
  lng: number;
}

interface ParcelGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

export interface MapParcel {
  id: string;
  reference: string;
  cadastre_ref?: string;
  geometry: ParcelGeometry;
  status: string;
  area_sqm: number;
  address?: {
    formatted?: string;
    street?: string;
    city?: string;
    postal_code?: string;
  };
  acquisition_price?: number;
  current_value?: number;
  acquisition_date?: string;
  centroid?: Coordinates;
}

interface GoogleMapProps {
  apiKey: string;
  center?: Coordinates;
  zoom?: number;
  parcels?: MapParcel[];
  selectedParcelId?: string;
  onParcelClick?: (parcel: MapParcel) => void;
  onMapClick?: (coordinates: Coordinates) => void;
  drawMode?: boolean;
  onDrawComplete?: (geometry: ParcelGeometry) => void;
  className?: string;
  style?: React.CSSProperties;
  mapType?: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
  showControls?: boolean;
  height?: string;
}

const STATUS_COLORS: Record<string, { fill: string; stroke: string }> = {
  prospecting: { fill: '#3b82f680', stroke: '#3b82f6' }, // Blue
  under_negotiation: { fill: '#f59e0b80', stroke: '#f59e0b' }, // Amber
  due_diligence: { fill: '#8b5cf680', stroke: '#8b5cf6' }, // Violet
  acquired: { fill: '#22c55e80', stroke: '#22c55e' }, // Green
  disposed: { fill: '#ef444480', stroke: '#ef4444' }, // Red
  archived: { fill: '#9ca3af80', stroke: '#9ca3af' }, // Gray
};

const MAP_STYLES = [
  {
    featureType: 'poi',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'transit',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#d4e6f1' }],
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#f8f9fa' }],
  },
];

// Helper to initialize map instance
function MapComponentInitializer({ onLoad }: { onLoad: (map: google.maps.Map) => void }) {
  const map = useMap();
  useEffect(() => {
    if (map) onLoad(map);
  }, [map, onLoad]);
  return null;
}

export function GoogleMap({
  apiKey,
  center = { lat: 48.8566, lng: 2.3522 }, // Default to Paris
  zoom = 13,
  parcels = [],
  selectedParcelId,
  onParcelClick,
  onMapClick,
  drawMode = false,
  onDrawComplete,
  className,
  style,
  mapType = 'satellite',
  showControls = true,
  height = '100%',
}: GoogleMapProps) {
  const mapRef = useRef<GoogleMapType | null>(null);
  const drawingManagerRef = useRef<DrawingManager | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapInstance, setMapInstance] = useState<GoogleMapType | null>(null);

  const [hoveredParcelId, setHoveredParcelId] = useState<string | null>(null);

  // Initialize drawing manager when draw mode is enabled
  useEffect(() => {
    if (!mapInstance || !drawMode) {
      if (drawingManagerRef.current) {
        (drawingManagerRef.current as any).setMap(null);
        drawingManagerRef.current = null;
      }
      return;
    }

    if (!drawingManagerRef.current && window.google?.maps?.drawing) {
      const DrawingManager = (window.google.maps.drawing as any).DrawingManager;
      drawingManagerRef.current = new DrawingManager({
        drawingMode: window.google.maps.drawing.OverlayType.POLYGON,
        drawingControl: true,
        drawingControlOptions: {
          position: window.google.maps.ControlPosition.TOP_CENTER,
          drawingModes: [window.google.maps.drawing.OverlayType.POLYGON],
        },
        polygonOptions: {
          editable: true,
          draggable: true,
          fillColor: '#2f2116',
          fillOpacity: 0.3,
          strokeColor: '#fee197',
          strokeWeight: 2,
          strokeOpacity: 0.8,
          clickable: false,
        },
      });
    }

    if (drawingManagerRef.current) {
      (drawingManagerRef.current as any).setMap(mapInstance);

      const listener = window.google?.maps?.event.addListener(
        drawingManagerRef.current,
        'polygoncomplete',
        (polygon: GooglePolygon) => {
          const geometry = polygon.getPath().getArray().map((latLng: LatLng) => ({
            lat: latLng.lat(),
            lng: latLng.lng(),
          }));

          // Close the polygon
          if (geometry.length > 0) {
            geometry.push(geometry[0]);
          }

          const parcelGeometry: ParcelGeometry = {
            type: 'Polygon',
            coordinates: [geometry.map((p) => [p.lng, p.lat])],
          };

          onDrawComplete?.(parcelGeometry);

          // Reset drawing mode
          (drawingManagerRef.current as any).setDrawingMode(null);
        }
      );

      return () => {
        if (listener) window.google?.maps?.event.removeListener(listener);
        (drawingManagerRef.current as any)?.setMap(null);
      };
    }
  }, [mapInstance, drawMode, onDrawComplete]);

  const handleMapLoad = useCallback((map: GoogleMapType) => {
    mapRef.current = map;
    setMapInstance(map);
    setMapLoaded(true);
  }, []);

  const handleParcelClick = useCallback(
    (parcel: MapParcel) => {
      onParcelClick?.(parcel);
    },
    [onParcelClick]
  );

  const handleMapClick = useCallback(
    (e: MapMouseEvent) => {
      if (e.detail.latLng && !drawMode) {
        onMapClick?.({ lat: e.detail.latLng.lat, lng: e.detail.latLng.lng });
      }
    },
    [onMapClick, drawMode]
  );

  // Convert parcel geometry to Google Maps polygon paths
  const getPolygonPaths = useCallback(
    (geometry: ParcelGeometry): google.maps.LatLngLiteral[] => {
      if (geometry.type === 'Polygon') {
        return (geometry.coordinates[0] as number[][]).map((coord) => ({ lat: coord[1], lng: coord[0] })); // [lat, lng]
      }
      // MultiPolygon - return first polygon for now
      if (geometry.type === 'MultiPolygon' && geometry.coordinates.length > 0) {
        return (geometry.coordinates[0][0] as number[][]).map((coord) => ({ lat: coord[1], lng: coord[0] }));
      }
      return [];
    },
    []
  );

  if (!apiKey) {
    return (
      <div
        className={cn('flex items-center justify-center bg-surface-muted', className)}
        style={{ height, ...style }}
        role="alert"
      >
        <div className="text-center p-4">
          <svg className="mx-auto h-12 w-12 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p className="mt-2 text-text-secondary">Google Maps API key not configured</p>
          <p className="text-sm text-text-muted">Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your environment variables</p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['drawing', 'geometry', 'places']}>
      <Map
        className={cn('rounded-xl overflow-hidden', className)}
        style={{ height, width: '100%', ...style }}
        defaultCenter={center}
        defaultZoom={zoom}
        mapTypeId={mapType}
        disableDefaultUI={!showControls}
        gestureHandling="cooperative"
        styles={MAP_STYLES}
        onClick={handleMapClick}
      >
        <MapComponentInitializer onLoad={handleMapLoad} />
        {/* Parcels Layer */}
        {parcels.map((parcel) => {
          const isSelected = parcel.id === selectedParcelId;
          const isHovered = parcel.id === hoveredParcelId;
          const statusColor = STATUS_COLORS[parcel.status] || STATUS_COLORS.prospecting;
          const paths = getPolygonPaths(parcel.geometry);

          return (
            <Polygon
              key={parcel.id}
              paths={paths}
              fillColor={isSelected || isHovered ? '#fee197' : statusColor.fill}
              fillOpacity={isSelected || isHovered ? 0.5 : 0.35}
              strokeColor={isSelected || isHovered ? '#2f2116' : statusColor.stroke}
              strokeWeight={isSelected || isHovered ? 3 : 2}
              strokeOpacity={0.9}
              clickable={true}
              onClick={() => handleParcelClick(parcel)}
              onMouseOver={() => setHoveredParcelId(parcel.id)}
              onMouseOut={() => setHoveredParcelId(null)}
            />
          );
        })}

        {/* Selected Parcel Centroid Marker */}
        {selectedParcelId && parcels.length > 0 && (
          <>
            {parcels
              .filter((p) => p.id === selectedParcelId && p.centroid)
              .map((parcel) => (
                <Marker
                  key={`centroid-${parcel.id}`}
                  position={{ lat: parcel.centroid!.lat, lng: parcel.centroid!.lng }}
                  icon={{
                    path: window.google?.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: '#fee197',
                    fillOpacity: 1,
                    strokeColor: '#2f2116',
                    strokeWeight: 2,
                  }}
                  zIndex={100}
                  clickable={false}
                />
              ))}
          </>
        )}

        {/* Info Window for Selected Parcel */}
        {selectedParcelId && parcels.length > 0 && (
          <>
            {parcels
              .filter((p) => p.id === selectedParcelId && p.centroid)
              .map((parcel) => (
                <InfoWindow
                  key={`infowindow-${parcel.id}`}
                  position={{ lat: parcel.centroid!.lat, lng: parcel.centroid!.lng }}
                  pixelOffset={[0, -30]}
                >
                  <div className="p-3 min-w-[280px] bg-white rounded-lg shadow-lg border border-border-primary">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-text-primary text-base">
                          {parcel.reference}
                        </h4>
                        {parcel.address?.formatted && (
                          <p className="text-sm text-text-secondary mt-1">{parcel.address.formatted}</p>
                        )}
                      </div>
                      <span
                        className="px-2 py-0.5 text-xs font-medium rounded-full bg-surface-muted text-text-secondary"
                      >
                        {parcel.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-text-muted">Surface</p>
                        <p className="font-medium text-text-primary">
                          {parcel.area_sqm.toLocaleString('fr-FR')} m²
                        </p>
                      </div>
                      {parcel.acquisition_price && (
                        <div>
                          <p className="text-text-muted">Prix d'acquisition</p>
                          <p className="font-medium text-text-primary">
                            {parcel.acquisition_price.toLocaleString('fr-FR', {
                              style: 'currency',
                              currency: 'EUR',
                            })}
                          </p>
                        </div>
                      )}
                      {parcel.current_value && (
                        <div>
                          <p className="text-text-muted">Valeur actuelle</p>
                          <p className="font-medium text-text-primary">
                            {parcel.current_value.toLocaleString('fr-FR', {
                              style: 'currency',
                              currency: 'EUR',
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </InfoWindow>
              ))}
          </>
        )}
      </Map>
    </APIProvider>
  );
}

// Map Legend Component
export function MapLegend({ parcels = [] }: { parcels?: MapParcel[] }) {
  const statusCounts = parcels.reduce((acc, parcel) => {
    acc[parcel.status] = (acc[parcel.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusLabels: Record<string, string> = {
    prospecting: 'Prospection',
    under_negotiation: 'En négociation',
    due_diligence: 'Due diligence',
    acquired: 'Acquis',
    disposed: 'Cédé',
    archived: 'Archivé',
  };

  return (
    <div className="bg-white rounded-lg border border-border-primary p-3 shadow-sm">
      <h4 className="font-medium text-text-primary mb-2 flex items-center gap-2">
        <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Légende
      </h4>
      <div className="space-y-2">
        {Object.entries(STATUS_COLORS).map(([status, colors]) => {
          const count = statusCounts[status] || 0;
          if (count === 0) return null;
          return (
            <div key={status} className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded border-2 flex-shrink-0"
                style={{
                  backgroundColor: colors.fill,
                  borderColor: colors.stroke,
                }}
              />
              <span className="text-sm text-text-secondary capitalize">{statusLabels[status] || status}</span>
              <span className="ml-auto text-sm text-text-muted bg-surface-muted px-2 py-0.5 rounded">
                {count}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 pt-3 border-t border-border-primary">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">Total parcelles</span>
          <span className="font-semibold text-text-primary">{parcels.length}</span>
        </div>
        <div className="flex items-center justify-between text-sm mt-1">
          <span className="text-text-secondary">Surface totale</span>
          <span className="font-semibold text-text-primary">
            {parcels.reduce((sum, p) => sum + p.area_sqm, 0).toLocaleString('fr-FR')} m²
          </span>
        </div>
      </div>
    </div>
  );
}

// Map Controls Component
export function MapControls({
  mapType,
  onMapTypeChange,
  onCenterMap,
  onToggleDrawMode,
  drawMode,
  onLocateUser,
}: {
  mapType: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
  onMapTypeChange: (type: 'roadmap' | 'satellite' | 'hybrid' | 'terrain') => void;
  onCenterMap: () => void;
  onToggleDrawMode: () => void;
  drawMode: boolean;
  onLocateUser: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 p-2 bg-white rounded-lg border border-border-primary shadow-sm">
      <div className="flex items-center gap-1 p-1 bg-surface-muted rounded">
        {(['roadmap', 'satellite', 'hybrid', 'terrain'] as const).map((type) => (
          <button
            key={type}
            onClick={() => onMapTypeChange(type)}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              mapType === type
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-white'
            }`}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <button
          onClick={onCenterMap}
          className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-muted rounded transition-colors w-full"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Centrer la carte
        </button>
        <button
          onClick={onLocateUser}
          className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-muted rounded transition-colors w-full"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 11c0 2 0 5 0 5zm-9.343-1.343A8 8 0 0017.657 7.343S17 5 15 3c0-2 0-5 0-5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 7v4m0 4h.01" />
          </svg>
          Ma position
        </button>
        <button
          onClick={onToggleDrawMode}
          className={`flex items-center gap-2 px-3 py-2 text-sm rounded transition-colors w-full ${
            drawMode
              ? 'bg-primary text-primary-foreground'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-muted'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          {drawMode ? 'Annuler dessin' : 'Dessiner parcelle'}
        </button>
      </div>
    </div>
  );
}