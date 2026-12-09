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
import {
  MAP_CENTER,
  START,
  END,
  routeLines,
  hazardMarkers,
} from "../../data/demoMap";

const SELECTED = "#066673";
const OTHER = "#94a3b8";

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
  const visibleIds = routes.map((r) => r.id);
  const activeLine = routeLines[activeId];
  const hazards = hazardMarkers.filter((h) => h.routeId === activeId);

  return (
    <figure className="mt-8">
      <div
        role="region"
        aria-label="Map of the selected route. A text list of directions and hazards follows the map."
        className="rounded-3xl overflow-hidden border border-app"
      >
        <MapContainer
          center={MAP_CENTER}
          zoom={14}
          scrollWheelZoom={false}
          style={{ height: "420px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitTo points={activeLine} />

          {visibleIds
            .filter((id) => id !== activeId && routeLines[id])
            .map((id) => (
              <Polyline
                key={id}
                positions={routeLines[id]}
                pathOptions={{ color: OTHER, weight: 4, dashArray: "6 8" }}
              />
            ))}

          {activeLine && (
            <Polyline
              positions={activeLine}
              pathOptions={{ color: SELECTED, weight: 7 }}
            />
          )}

          <CircleMarker
            center={START.position}
            radius={10}
            pathOptions={{ color: "#102a43", fillColor: "#102a43", fillOpacity: 1 }}
          >
            <Popup>Start: {START.name}</Popup>
          </CircleMarker>
          <CircleMarker
            center={END.position}
            radius={10}
            pathOptions={{ color: "#087e8b", fillColor: "#087e8b", fillOpacity: 1 }}
          >
            <Popup>Destination: {END.name}</Popup>
          </CircleMarker>

          {hazards.map((h) => (
            <CircleMarker
              key={h.id}
              center={h.position}
              radius={11}
              pathOptions={{ color: "#b45309", fillColor: "#f59e0b", fillOpacity: 1, weight: 3 }}
            >
              <Popup>Hazard: {h.label}</Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <figcaption className="mt-3 text-sm text-soft">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          <li><span className="font-semibold">Solid teal line:</span> selected route</li>
          <li><span className="font-semibold">Dashed grey:</span> other options</li>
          <li><span className="font-semibold">Amber circle:</span> hazard</li>
        </ul>
        {hazards.length > 0 && (
          <ul className="mt-2 font-semibold text-amber-600">
            {hazards.map((h) => (
              <li key={h.id}>Hazard on this route: {h.label}</li>
            ))}
          </ul>
        )}
        <p className="mt-2">Demonstration geometry. Map data © OpenStreetMap contributors.</p>
      </figcaption>
    </figure>
  );
}