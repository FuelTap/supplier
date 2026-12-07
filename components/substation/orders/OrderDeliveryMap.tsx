"use client";

import "leaflet/dist/leaflet.css";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Minus, Plus } from "lucide-react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import type { RoutePoint } from "@/lib/data/mock-station-order";

export default function OrderDeliveryMap({
  route,
  pickup,
  destination,
}: {
  route: RoutePoint[];
  pickup: string;
  destination: string;
}) {
  return (
    <div className="relative isolate aspect-[1.58] min-h-60 w-full overflow-hidden rounded-2xl bg-[#e8ebec]">
      <MapContainer
        bounds={route}
        boundsOptions={{ padding: [36, 48], maxZoom: 16 }}
        zoomControl={false}
        scrollWheelZoom={false}
        className="absolute inset-0"
        aria-label="Preview delivery route"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline positions={route} pathOptions={{ color: "#fff", opacity: 0.9, weight: 7 }} />
        <Polyline positions={route} pathOptions={{ color: "#1d2940", opacity: 0.95, weight: 4 }} />
        <CircleMarker center={route[0]} radius={6} pathOptions={{ color: "#fff", fillColor: "#1e3a8a", fillOpacity: 1, weight: 2 }}>
          <Popup>Pickup · {pickup}</Popup>
        </CircleMarker>
        <CircleMarker center={route[route.length - 1]} radius={6} pathOptions={{ color: "#fff", fillColor: "#0d9467", fillOpacity: 1, weight: 2 }}>
          <Popup>Delivery · {destination}</Popup>
        </CircleMarker>
        <DeliveryMapControls />
      </MapContainer>
    </div>
  );
}

function DeliveryMapControls() {
  const map = useMap();
  const controls = [
    { label: "Pan left", Icon: ChevronLeft, action: () => map.panBy([-90, 0]) },
    { label: "Pan right", Icon: ChevronRight, action: () => map.panBy([90, 0]) },
    { label: "Pan down", Icon: ChevronDown, action: () => map.panBy([0, 90]) },
    { label: "Pan up", Icon: ChevronUp, action: () => map.panBy([0, -90]) },
    { label: "Zoom out", Icon: Minus, action: () => map.zoomOut() },
    { label: "Zoom in", Icon: Plus, action: () => map.zoomIn() },
  ];

  return (
    <div aria-label="Map controls" role="group" className="absolute right-2 bottom-6 z-[450] flex divide-x divide-gray-100 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      {controls.map(({ label, Icon, action }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          onClick={action}
          className="grid size-9 cursor-pointer place-items-center text-black hover:bg-gray-100 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:size-8"
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
