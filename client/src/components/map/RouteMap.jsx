import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const SELECTED = "#066673";

// Zoom the map to fit the active route.
function FitTo({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points?.length) map.fitBounds(points, { padding: [40, 40] });
  }, [map, points]);
  return null;
}

export default function RouteMap({ routes, selectedId }) {
  const activeId = selectedId ?? routes.find((r) => r.suitable)?.id ?? routes[0]?.id;
  const activeRoute = routes.find((route) => route.id === activeId);
  const activeLine = activeRoute?.geometry || [];
  const origin = activeRoute?.origin;
  const destination = activeRoute?.destination;

  return (
    <figure className="mt-8">
      <div
        role="region"
        aria-label="Map of the selected route. A text list of directions follows the map."
        className="rounded-3xl overflow-hidden border border-app"
      >
        <MapContainer
          center={origin?.position || activeLine[0]}
          zoom={14}
          scrollWheelZoom={false}
          style={{ height: "420px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitTo points={activeLine} />

          {activeLine.length > 0 && (
            <Polyline
              positions={activeLine}
              pathOptions={{ color: SELECTED, weight: 7 }}
            />
          )}

          {origin?.position && (
            <CircleMarker
              center={origin.position}
              radius={10}
              pathOptions={{ color: "#102a43", fillColor: "#102a43", fillOpacity: 1 }}
            >
              <Popup>Start: {origin.name}</Popup>
            </CircleMarker>
          )}
          {destination?.position && (
            <CircleMarker
              center={destination.position}
              radius={10}
              pathOptions={{ color: "#087e8b", fillColor: "#087e8b", fillOpacity: 1 }}
            >
              <Popup>Destination: {destination.name}</Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>

      <figcaption className="mt-3 text-sm text-soft">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          <li><span className="font-semibold">Solid teal line:</span> selected route</li>
        </ul>
        <p className="mt-2">
          Route geometry © OpenStreetMap contributors, via OpenRouteService. Map tiles require an internet connection.
        </p>
      </figcaption>
    </figure>
  );
}