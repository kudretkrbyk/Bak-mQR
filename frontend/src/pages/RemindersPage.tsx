import { MessageCircle, Send, XCircle } from "lucide-react";
import { Button } from "../components/Button";
import { useCancelReminderMutation, useMarkSentMutation, useOpenWhatsappMutation, useRemindersQuery } from "../api/apiSlice";

export function RemindersPage() {
  const { data } = useRemindersQuery();
  const [openWhatsapp] = useOpenWhatsappMutation();
  const [markSent] = useMarkSentMutation();
  const [cancelReminder] = useCancelReminderMutation();
  const rows = data?.data ?? [];

  async function open(id: number) {
    const result = await openWhatsapp(id).unwrap();
    window.open(result.data.url, "_blank");
  }

  return (
    <div className="stack">
      <h1>Hatırlatmalar</h1>
      <div className="tabs"><button>Bugün</button><button>Yaklaşan</button><button>Açılmış</button><button>Gönderilmiş</button><button>İptal</button></div>
      <div className="table">
        {rows.map((row: any) => (
          <div key={row.id} className="row reminder-row">
            <span>{row.Vehicle?.plate ?? "Araç"}</span>
            <span>{new Date(row.scheduledAt).toLocaleDateString("tr-TR")}</span>
            <span>{row.status}</span>
            <Button variant="secondary" icon={<MessageCircle size={16} />} onClick={() => open(row.id)}>WhatsApp'ta Aç</Button>
            <Button variant="secondary" icon={<Send size={16} />} onClick={() => markSent(row.id)}>Gönderildi</Button>
            <Button variant="ghost" icon={<XCircle size={16} />} onClick={() => cancelReminder(row.id)}>İptal</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
