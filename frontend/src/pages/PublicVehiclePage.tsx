import { Phone, MessageCircle } from "lucide-react";
import { useParams } from "react-router-dom";
import { usePublicVehicleQuery } from "../api/apiSlice";
import { Button } from "../components/Button";

export function PublicVehiclePage() {
  const { token = "" } = useParams();
  const { data, isLoading } = usePublicVehicleQuery(token);
  if (isLoading) return <main className="public-page">Yükleniyor...</main>;
  const item = data?.data;
  return (
    <main className="public-page">
      <section className="public-header">
        <h1>{item?.workshop.name}</h1>
        <p>{item?.vehicle.plate}</p>
        <div className="actions">
          {item?.workshop.phone && <a href={`tel:${item.workshop.phone}`}><Button icon={<Phone size={18} />}>Servisi Ara</Button></a>}
          {item?.workshop.whatsappPhone && <a href={`https://wa.me/${item.workshop.whatsappPhone}`}><Button variant="secondary" icon={<MessageCircle size={18} />}>Ustaya Yaz</Button></a>}
        </div>
      </section>
      {item?.lastService && <section className="panel">
        <h2>Son Bakım</h2>
        <p>{new Date(item.lastService.serviceDate).toLocaleDateString("tr-TR")} · {item.lastService.mileage.toLocaleString("tr-TR")} km</p>
        <p>{item.lastService.completedWork}</p>
        {item.lastService.futureWork && <p className="muted">{item.lastService.futureWork}</p>}
      </section>}
      <section className="panel">
        <h2>Bakım Geçmişi</h2>
        {item?.history.map((record: any, index: number) => (
          <div className="record" key={index}>
            <strong>{new Date(record.serviceDate).toLocaleDateString("tr-TR")}</strong>
            <p>{record.completedWork}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
