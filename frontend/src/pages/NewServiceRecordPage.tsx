import { zodResolver } from "@hookform/resolvers/zod";
import { Mic, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { z } from "zod";
import { useCreateServiceRecordMutation } from "../api/apiSlice";
import { Button } from "../components/Button";
import { Field, TextArea } from "../components/Field";
import { VoiceRecorder } from "../features/voice/VoiceRecorder";

const schema = z.object({
  plate: z.string().min(2),
  mileage: z.coerce.number().positive(),
  phone: z.string().min(10),
  optionalCustomerName: z.string().optional(),
  completedWork: z.string().min(3),
  futureWork: z.string().optional(),
  nextServiceMileage: z.coerce.number().optional().or(z.literal("")),
  nextServiceDate: z.string().optional(),
  privateNote: z.string().optional(),
  consentGranted: z.boolean().default(false)
});

export function NewServiceRecordPage() {
  const [params] = useSearchParams();
  const [voiceOpen, setVoiceOpen] = useState(params.get("voice") === "1");
  const [createRecord, { isLoading, data, error }] = useCreateServiceRecordMutation();
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<any>({ resolver: zodResolver(schema), defaultValues: { consentGranted: false } });

  useEffect(() => {
    const draft = localStorage.getItem("serviceRecordDraft");
    if (draft) reset(JSON.parse(draft));
  }, [reset]);

  async function submit(values: any) {
    localStorage.setItem("serviceRecordDraft", JSON.stringify(values));
    const payload = { ...values, nextServiceMileage: values.nextServiceMileage || null, nextServiceDate: values.nextServiceDate || null };
    await createRecord(payload).unwrap();
    localStorage.removeItem("serviceRecordDraft");
  }

  function applyVoice(parsed: any) {
    Object.entries(parsed).forEach(([key, value]) => setValue(key, value));
    setVoiceOpen(false);
  }

  return (
    <div className="stack">
      <section className="toolbar">
        <div><h1>Yeni Bakım Kaydı</h1><p>Araç, telefon ve bakım bilgisini tek işlemde kaydedin.</p></div>
        <Button variant="secondary" icon={<Mic size={18} />} onClick={() => setVoiceOpen(true)}>Sesle Doldur</Button>
      </section>
      <form className="form-grid" onSubmit={handleSubmit(submit)}>
        <Field label="Plaka" {...register("plate")} error={errors.plate?.message as string} />
        <Field label="Kilometre" type="number" {...register("mileage")} error={errors.mileage?.message as string} />
        <Field label="Telefon" {...register("phone")} error={errors.phone?.message as string} />
        <Field label="Müşteri adı" {...register("optionalCustomerName")} />
        <TextArea label="Yapılan işlemler" {...register("completedWork")} error={errors.completedWork?.message as string} />
        <TextArea label="Sonraki bakımda yapılacaklar" {...register("futureWork")} />
        <Field label="Sonraki bakım kilometresi" type="number" {...register("nextServiceMileage")} />
        <Field label="Sonraki bakım tarihi" type="date" {...register("nextServiceDate")} />
        <TextArea label="Özel servis notu" {...register("privateNote")} />
        <label className="check"><input type="checkbox" {...register("consentGranted")} /> Müşterinin bakım hatırlatma mesajı almayı kabul ettiğini onaylıyorum.</label>
        {error && <div className="alert">Kayıt oluşturulamadı.</div>}
        {data && <div className="success">Bakım kaydı oluşturuldu. QR: {data.data.qrUrl}</div>}
        <Button disabled={isLoading} icon={<Save size={18} />}>{isLoading ? "Kaydediliyor" : "Kaydet"}</Button>
      </form>
      {voiceOpen && <VoiceRecorder onClose={() => setVoiceOpen(false)} onApply={applyVoice} />}
    </div>
  );
}
