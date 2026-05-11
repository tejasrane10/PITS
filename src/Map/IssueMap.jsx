import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function IssueMap({ location }) {
    console.log(location);
    return (
        <MapContainer
            center={[location.lat, location.lng]}
            zoom={12}
            className="h-64 w-full rounded-lg"
        >
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[location.lat, location.lng]} />
        </MapContainer>
    );
}
