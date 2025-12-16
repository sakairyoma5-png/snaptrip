import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navigation, Star, MapPin, Loader2 } from "lucide-react";
import type { Spot } from "@shared/schema";
import { getSpotImage } from "@/lib/api";
import type { AestheticType } from "./AestheticTag";
import { AestheticTagList } from "./AestheticTag";

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const customIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const userLocationIcon = new L.Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#3b82f6" stroke="#fff" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
    </svg>
  `),
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

interface SpotMapProps {
  spots: Spot[];
  onSpotClick?: (spot: Spot) => void;
  userLocation?: { lat: number; lng: number } | null;
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

function getGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export function SpotMap({ spots, onSpotClick, userLocation }: SpotMapProps) {
  const spotsWithCoords = useMemo(() => 
    spots.filter(s => s.latitude && s.longitude),
    [spots]
  );

  const spotsWithDistance = useMemo(() => {
    if (!userLocation) return spotsWithCoords.map(s => ({ ...s, distance: null }));
    return spotsWithCoords.map(s => ({
      ...s,
      distance: calculateDistance(userLocation.lat, userLocation.lng, s.latitude!, s.longitude!),
    })).sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
  }, [spotsWithCoords, userLocation]);

  const center: [number, number] = useMemo(() => {
    if (userLocation) return [userLocation.lat, userLocation.lng];
    if (spotsWithCoords.length > 0) {
      const avgLat = spotsWithCoords.reduce((sum, s) => sum + s.latitude!, 0) / spotsWithCoords.length;
      const avgLng = spotsWithCoords.reduce((sum, s) => sum + s.longitude!, 0) / spotsWithCoords.length;
      return [avgLat, avgLng];
    }
    return [35.6762, 139.6503];
  }, [spotsWithCoords, userLocation]);

  if (spotsWithCoords.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <MapPin className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>位置情報付きのスポットがありません</p>
        </div>
      </div>
    );
  }

  return (
    <MapContainer
      center={center}
      zoom={13}
      className="h-full w-full rounded-lg"
      style={{ minHeight: "400px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <RecenterMap center={center} />
      
      {userLocation && (
        <Marker 
          position={[userLocation.lat, userLocation.lng]} 
          icon={userLocationIcon}
        >
          <Popup>
            <div className="text-center font-medium">現在地</div>
          </Popup>
        </Marker>
      )}
      
      {spotsWithDistance.map((spot) => (
        <Marker
          key={spot.id}
          position={[spot.latitude!, spot.longitude!]}
          icon={customIcon}
        >
          <Popup>
            <div className="w-56 p-0">
              <img
                src={getSpotImage(spot)}
                alt={spot.name}
                className="w-full h-24 object-cover rounded-t-md"
              />
              <div className="p-2 space-y-2">
                <div className="font-semibold text-sm">{spot.name}</div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span>{spot.location}</span>
                </div>
                {spot.distance !== null && (
                  <Badge variant="secondary" className="text-xs">
                    <Navigation className="h-3 w-3 mr-1" />
                    {formatDistance(spot.distance)}
                  </Badge>
                )}
                <div className="flex items-center gap-1 text-xs">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{spot.rating?.toFixed(1) || "N/A"}</span>
                </div>
                <AestheticTagList 
                  tags={(spot.aesthetics?.slice(0, 2) || []) as AestheticType[]} 
                  size="sm" 
                />
                <div className="flex gap-1 pt-1">
                  <Button
                    size="sm"
                    variant="default"
                    className="flex-1 text-xs"
                    onClick={() => onSpotClick?.(spot)}
                    data-testid={`button-map-spot-${spot.id}`}
                  >
                    詳細を見る
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs"
                    asChild
                  >
                    <a 
                      href={getGoogleMapsDirectionsUrl(spot.latitude!, spot.longitude!)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`button-map-directions-${spot.id}`}
                    >
                      <Navigation className="h-3 w-3" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

interface SpotListWithDistanceProps {
  spots: Spot[];
  userLocation: { lat: number; lng: number } | null;
  onSpotClick?: (spot: Spot) => void;
}

export function SpotListWithDistance({ spots, userLocation, onSpotClick }: SpotListWithDistanceProps) {
  const spotsWithDistance = useMemo(() => {
    const filtered = spots.filter(s => s.latitude && s.longitude);
    if (!userLocation) return filtered.map(s => ({ ...s, distance: null }));
    return filtered.map(s => ({
      ...s,
      distance: calculateDistance(userLocation.lat, userLocation.lng, s.latitude!, s.longitude!),
    })).sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
  }, [spots, userLocation]);

  return (
    <div className="space-y-3">
      {spotsWithDistance.map((spot) => (
        <div
          key={spot.id}
          className="flex gap-3 p-3 rounded-lg bg-card border hover-elevate cursor-pointer"
          onClick={() => onSpotClick?.(spot)}
          data-testid={`card-spot-distance-${spot.id}`}
        >
          <img
            src={getSpotImage(spot)}
            alt={spot.name}
            className="w-20 h-20 rounded-md object-cover"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{spot.name}</h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="truncate">{spot.location}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1 text-sm">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span>{spot.rating?.toFixed(1)}</span>
              </div>
              {spot.distance !== null && (
                <Badge variant="secondary" className="text-xs">
                  <Navigation className="h-3 w-3 mr-1" />
                  {formatDistance(spot.distance)}
                </Badge>
              )}
            </div>
            <AestheticTagList 
              tags={(spot.aesthetics?.slice(0, 2) || []) as AestheticType[]} 
              size="sm" 
            />
          </div>
          <Button
            size="icon"
            variant="outline"
            className="shrink-0 self-center"
            asChild
            onClick={(e) => e.stopPropagation()}
          >
            <a 
              href={getGoogleMapsDirectionsUrl(spot.latitude!, spot.longitude!)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`button-directions-${spot.id}`}
            >
              <Navigation className="h-4 w-4" />
            </a>
          </Button>
        </div>
      ))}
    </div>
  );
}

export function useUserLocation() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError("お使いのブラウザは位置情報に対応していません");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLoading(false);
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError("位置情報の使用が拒否されました");
            break;
          case err.POSITION_UNAVAILABLE:
            setError("位置情報を取得できませんでした");
            break;
          case err.TIMEOUT:
            setError("位置情報の取得がタイムアウトしました");
            break;
          default:
            setError("位置情報の取得に失敗しました");
        }
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  return { location, loading, error, requestLocation };
}

export function LocationButton({ 
  onLocationReceived, 
  loading, 
  hasLocation 
}: { 
  onLocationReceived: () => void;
  loading: boolean;
  hasLocation: boolean;
}) {
  return (
    <Button
      variant={hasLocation ? "default" : "outline"}
      size="sm"
      onClick={onLocationReceived}
      disabled={loading}
      data-testid="button-get-location"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <Navigation className="h-4 w-4 mr-2" />
      )}
      {hasLocation ? "現在地取得済み" : "現在地を取得"}
    </Button>
  );
}
