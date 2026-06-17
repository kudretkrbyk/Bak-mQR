import { Link } from "react-router-dom";
import { Mic, Plus, Search } from "lucide-react";
import { useState } from "react";
import { useTodayRemindersQuery, useUpcomingRemindersQuery, useVehiclesQuery } from "../api/apiSlice";
import { Button } from "../components/Button";

export function DashboardPage() {
  const [q, setQ] = useState("");
  const { data: today } = useTodayRemindersQuery();
  const { data: upcoming } = useUpcomingRemindersQuery();
  const { data: vehicles } = useVehiclesQuery();
  const recentVehicles = vehicles?.data?.slice(0, 5) ?? [];

  return (
    <div className="stack">
      <section className="toolbar">
        <div>
          <h1>Servis Paneli</h1>
          <p>Bugünkü işleri, araçları ve hızlı kayıt akışını tek yerden yönetin.</p>
        </div>
        <Link to="/new"><Button icon={<Plus size={18} />}>Yeni Bakım Kaydı</Button></Link>
        <Link to="/new?voice=1"><Button variant="secondary" icon={<Mic size={18} />}>Bakımı Sesle Anlat</Button></Link>
      </section>
      <section className="search">
        <Search size={18} />
        <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Plaka veya telefon ile hızlı arama" />
      </section>
      <section className="grid two">
        <Panel title="Bugünkü Hatırlatmalar" rows={today?.data ?? []} />
        <Panel title="Yaklaşan Bakımlar" rows={upcoming?.data ?? []} />
      </section>
      <section>
        <h2>Son Araçlar</h2>
        <div className="table">
          {recentVehicles.map((vehicle: any) => (
            <Link key={vehicle.id} to={`/vehicles/${vehicle.id}`} className="row">
              <span>{vehicle.plate}</span>
              <span>{vehicle.optionalCustomerName || "Müşteri adı yok"}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Panel({ title, rows }: { title: string; rows: any[] }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      {rows.length === 0 ? <p className="muted">Kayıt yok.</p> : rows.slice(0, 5).map((row) => (
        <div key={row.id} className="row"><span>{row.Vehicle?.plate ?? "Araç"}</span><span>{new Date(row.scheduledAt).toLocaleDateString("tr-TR")}</span></div>
      ))}
    </div>
  );
}
