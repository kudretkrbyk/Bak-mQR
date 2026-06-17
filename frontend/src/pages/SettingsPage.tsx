import { useForm } from "react-hook-form";
import { Save } from "lucide-react";
import { Button } from "../components/Button";
import { Field, TextArea } from "../components/Field";
import { useSettingsQuery, useUpdateSettingsMutation } from "../api/apiSlice";

export function SettingsPage() {
  const { data } = useSettingsQuery();
  const [updateSettings, { isLoading }] = useUpdateSettingsMutation();
  const { register, handleSubmit, reset } = useForm<any>({ values: data?.data });
  return (
    <div className="stack">
      <h1>Servis Ayarları</h1>
      <form className="form-grid" onSubmit={handleSubmit((values) => updateSettings(values))}>
        <Field label="Servis adı" {...register("name")} />
        <Field label="Telefon" {...register("phone")} />
        <Field label="WhatsApp telefonu" {...register("whatsappPhone")} />
        <TextArea label="Adres" {...register("address")} />
        <Button disabled={isLoading} icon={<Save size={18} />}>Kaydet</Button>
        <Button type="button" variant="secondary" onClick={() => reset(data?.data)}>Geri Al</Button>
      </form>
    </div>
  );
}
