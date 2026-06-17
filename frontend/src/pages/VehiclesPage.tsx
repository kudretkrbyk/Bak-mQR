import { Link } from "react-router-dom";
import { QrCode } from "lucide-react";
import { useVehiclesQuery } from "../api/apiSlice";

export function VehiclesPage() {
  const { data, isLoading } = useVehiclesQuery();
  const rows = data?.data ?? [];
  return (
    <div className="stack">
      <h1>Araç Listesi</h1>
      {isLoading ? <p>Yükleniyor...</p> : <div className="table">
        {rows.map((vehicle: any) => (
          <Link key={vehicle.id} to={`/vehicles/${vehicle.id}`} className="row">
            <span>{vehicle.plate}</span>
            <span>{vehicle.optionalCustomerName || "Müşteri adı yok"}</span>
            <QrCode size={18} />
          </Link>
        ))}
      </div>}
    </div>
  );
}
