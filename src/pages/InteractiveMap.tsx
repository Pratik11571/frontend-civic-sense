import React, { useState, useEffect } from "react";
import { GoogleMap, LoadScript, Marker, InfoWindow } from "@react-google-maps/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Filter, Search, Navigation, AlertTriangle } from "lucide-react";

const apiKey = import.meta.env.VITE_MAPS_API_KEY;

const containerStyle = { width: "100%", height: "500px", borderRadius: "12px" };
const center = { lat: 20.5937, lng: 78.9629 };

// Helper function to select marker icon based on priority
const getMarkerIconUrl = (priority: string): string => {
  const priorityLower = priority?.toLowerCase();
  switch (priorityLower) {
    case 'high':
      return 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';
    case 'medium':
      return 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png';
    case 'low':
      return 'http://maps.google.com/mapfiles/ms/icons/green-dot.png';
    default:
      return 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png';
  }
};


const InteractiveMap: React.FC = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mapCenter, setMapCenter] = useState(center);

  // useEffect for fetching data remains the same...
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch(import.meta.env.VITE_BACKEND_URL+"/api/reports/map-data");
        if (!res.ok) {
          throw new Error(`API call failed with status: ${res.status}`);
        }
        const data = await res.json();
        const mapped = data
          .map((r: any) => {
            const lat = r?.location?.coordinates?.latitude;
            const lng = r?.location?.coordinates?.longitude;

            if (typeof lat !== 'number' || typeof lng !== 'number') {
              return null;
            }

            return {
              id: r._id,
              title: r.title || "Untitled Report",
              priority: r.priority || "low",
              location: { lat, lng, name: r.location.address },
              //... other properties
            };
          })
          .filter(Boolean);
        setReports(mapped);
      } catch (err) {
        console.error("Failed to fetch or parse reports:", err);
      }
    };
    fetchReports();
  }, []);


  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ... (rest of the component logic)

  return (
    <div className="space-y-6">
      {/* Header and Search UI... */}
      <Card>
        <CardHeader>{/* ... */}</CardHeader>
        <CardContent>
          {/* ... Search Input ... */}
          <LoadScript googleMapsApiKey={apiKey!}>
            <GoogleMap
              mapContainerStyle={containerStyle}
              center={mapCenter}
              zoom={mapCenter === center ? 5 : 12}
            >
              {filteredReports.map((report) => (
                <Marker
                  key={report.id}
                  position={report.location}
                  onClick={() => setSelectedReport(report)}
                  icon={getMarkerIconUrl(report.priority)} // <-- The change is here
                />
              ))}

              {selectedReport && (
                <InfoWindow
                  position={selectedReport.location}
                  onCloseClick={() => setSelectedReport(null)}
                >
                  {/* InfoWindow content... */}
                </InfoWindow>
              )}
            </GoogleMap>
          </LoadScript>
        </CardContent>
      </Card>
    </div>
  );
};

export default InteractiveMap;