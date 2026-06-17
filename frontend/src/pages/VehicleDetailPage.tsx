import { Download, Link as LinkIcon, Printer } from "lucide-react";
import { useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { useVehicleQrQuery, useVehicleQuery } from "../api/apiSlice";

export function VehicleDetailPage() {
  const { id = "" } = useParams();
  const { data } = useVehicleQuery(id);
  const { data: qr } = useVehicleQrQuery(id);
  const vehicle = data?.data;
  const qrData = qr?.data;
  return (
    <div className="stack">
      <section className="toolbar">
        <div><h1>{vehicle?.plate ?? "Araç"}</h1><p>{vehicle?.optionalCustomerName ?? "Araç detayı"}</p></div>
      </section>
      <section className="grid two">
        <div className="panel qr-card">
          <img src={qrData?.qrCodeUrl} alt="Araç QR kodu" />
          <p>Bakım geçmişinizi görüntülemek için QR kodu okutun.</p>
          <div className="actions">
            <Button variant="secondary" icon={<LinkIcon size={18} />} onClick={() => navigator.clipboard.writeText(qrData?.qrUrl)}>Bağlantıyı Kopyala</Button>
            <Button variant="secondary" icon={<Download size={18} />} onClick={() => window.open(qrData?.qrCodeUrl)}>QR İndir</Button>
            <Button variant="secondary" icon={<Printer size={18} />} onClick={() => window.print()}>Yazdır</Button>
          </div>
        </div>
        <div className="panel">
          <h2>Bakım Geçmişi</h2>
          {(vehicle?.ServiceRecords ?? []).map((record: any) => (
            <div key={record.id} className="record">
              <strong>{new Date(record.serviceDate).toLocaleDateString("tr-TR")} · {record.mileage?.toLocaleString("tr-TR")} km</strong>
              <p>{record.completedWork}</p>
              {record.futureWork && <p className="muted">{record.futureWork}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
