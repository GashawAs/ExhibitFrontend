import { useEffect, useState } from "react";
import axios from "axios";

interface Address {
  deptId: string;
  description: string;
}

interface AddressProps {
  onAddressChange: (deptId: string) => void;
}

const Address: React.FC<AddressProps> = ({ onAddressChange }) => {
  const [regions, setRegions] = useState<Address[]>([]);
  const [zones, setZones] = useState<Address[]>([]);
  const [woredas, setWoredas] = useState<Address[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [selectedDescription, setSelectedDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRegions();
  }, []);

  const fetchRegions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response:any = await axios.get(
        "http://localhost:9191/admin/address/FirstBranches",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setRegions(response.data.data);
    } catch (error) {
      console.error("Error fetching regions:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAddresses = async (deptId: string, setData: React.Dispatch<React.SetStateAction<Address[]>>) => {
    if (!deptId) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response :any= await axios.get(
        `http://localhost:9191/admin/address/ListAddresses?deptid=${deptId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setData(response.data.data);
    } catch (error) {
      console.error("Error fetching addresses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const regionId = event.target.value;
    const selectedRegion = regions.find((region) => region.deptId === regionId);
    setSelectedDeptId(regionId);
    setSelectedDescription(selectedRegion ? selectedRegion.description : "");
    onAddressChange(regionId);
    setZones([]);
    setWoredas([]);
    fetchAddresses(regionId, setZones);
  };

  const handleZoneChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const zoneId = event.target.value;
    const selectedZone = zones.find((zone) => zone.deptId === zoneId);
    setSelectedDeptId(zoneId);
    onAddressChange(zoneId);
    setSelectedDescription(selectedZone ? selectedZone.description : "");
    setWoredas([]);
    fetchAddresses(zoneId, setWoredas);
  };

  const handleWoredaChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const woredaId = event.target.value;
    const selectedWoreda = woredas.find((woreda) => woreda.deptId === woredaId);
    setSelectedDeptId(woredaId);
    onAddressChange(woredaId);
    setSelectedDescription(selectedWoreda ? selectedWoreda.description : "");
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "row",
      gap: "1rem",
      width: "100%",
      maxWidth: "500px",
      margin: "0 auto"
    }}>
      <select
        style={{
          padding: "0.75rem",
          borderRadius: "6px",
          border: "1px solid #ced4da",
          fontSize: "1rem",
          width: "100%",
          backgroundColor: loading ? "#f8f9fa" : "white",
          cursor: loading ? "not-allowed" : "pointer"
        }}
        onChange={handleRegionChange}
        value={selectedDeptId}
        disabled={loading}
      >
        <option value="">Region</option>
        {regions.map((region) => (
          <option key={region.deptId} value={region.deptId}>
            {region.description}
          </option>
        ))}
      </select>

      <select
        style={{
          padding: "0.75rem",
          borderRadius: "6px",
          border: "1px solid #ced4da",
          fontSize: "1rem",
          width: "100%",
          backgroundColor: !zones.length || loading ? "#f8f9fa" : "white",
          cursor: !zones.length || loading ? "not-allowed" : "pointer"
        }}
        onChange={handleZoneChange}
        value={selectedDeptId}
        disabled={!zones.length || loading}
      >
        <option value="">Zone</option>
        {zones.map((zone) => (
          <option key={zone.deptId} value={zone.deptId}>
            {zone.description}
          </option>
        ))}
      </select>

      <select
        style={{
          padding: "0.75rem",
          borderRadius: "6px",
          border: "1px solid #ced4da",
          fontSize: "1rem",
          width: "100%",
          backgroundColor: !woredas.length || loading ? "#f8f9fa" : "white",
          cursor: !woredas.length || loading ? "not-allowed" : "pointer"
        }}
        onChange={handleWoredaChange}
        value={selectedDeptId}
        disabled={!woredas.length || loading}
      >
        <option value="">Woreda</option>
        {woredas.map((woreda) => (
          <option key={woreda.deptId} value={woreda.deptId}>
            {woreda.description}
          </option>
        ))}
      </select>

      {loading && (
        <div style={{
          textAlign: "center",
          color: "#6c757d",
          fontSize: "0.875rem"
        }}>
          Loading...
        </div>
      )}
    </div>
  );
};

export default Address;