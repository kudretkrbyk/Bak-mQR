import { zodResolver } from '@hookform/resolvers/zod'
import { MessageCircle, Mic, Save, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { useCreateServiceRecordMutation } from '../api/apiSlice'
import { Button } from '../components/Button'
import { Field, TextArea } from '../components/Field'
import { VoiceRecorder } from '../features/voice/VoiceRecorder'

const schema = z.object({
  plate: z.string().min(2),
  mileage: z.coerce.number().positive(),
  phone: z.string().min(10),
  optionalCustomerName: z.string().optional(),
  completedWork: z.string().min(3),
  futureWork: z.string().optional(),
  nextServiceMileage: z.coerce.number().optional().or(z.literal('')),
  nextServiceDate: z.string().optional(),
  privateNote: z.string().optional(),
  consentGranted: z.boolean().default(false),
})

export function NewServiceRecordPage() {
  const [params] = useSearchParams()
  const [voiceOpen, setVoiceOpen] = useState(params.get('voice') === '1')
  const [voiceTranscript, setVoiceTranscript] = useState('')
  const defaultServiceDate = new Date()
  defaultServiceDate.setFullYear(defaultServiceDate.getFullYear() + 1)
  const defaultDateValue = defaultServiceDate.toISOString().slice(0, 10)
  const [createRecord, { isLoading, data, error }] =
    useCreateServiceRecordMutation()
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(schema),
    defaultValues: {
      consentGranted: true,
      nextServiceDate: defaultDateValue,
    },
  })

  useEffect(() => {
    const draft = localStorage.getItem('serviceRecordDraft')
    if (draft) {
      reset({
        consentGranted: true,
        nextServiceDate: defaultDateValue,
        ...JSON.parse(draft),
      })
    }
  }, [reset])

  async function submit(values: any) {
    localStorage.setItem('serviceRecordDraft', JSON.stringify(values))
    const payload = {
      ...values,
      nextServiceMileage: values.nextServiceMileage || null,
      nextServiceDate: values.nextServiceDate || null,
    }
    await createRecord(payload).unwrap()
    localStorage.removeItem('serviceRecordDraft')
  }

  function applyVoice(parsed: any, voiceUploadId: number, transcript: string) {
    Object.entries(parsed).forEach(([key, value]) => setValue(key, value))
    setValue('voiceUploadId', voiceUploadId)
    setValue('rawTranscript', transcript)
    setValue('sourceType', 'VOICE')
    setVoiceTranscript(transcript)
    setVoiceOpen(false)
  }

  return (
    <div className="stack">
      <section className="toolbar">
        <div>
          <h1>Yeni Bakım Kaydı</h1>
          <p>Araç, telefon ve bakım bilgisini tek işlemde kaydedin.</p>
        </div>
        <Button
          variant="secondary"
          icon={<Mic size={18} />}
          onClick={() => setVoiceOpen(true)}
        >
          Sesle Doldur
        </Button>
      </section>
      <form className="form-grid" onSubmit={handleSubmit(submit)}>
        {voiceTranscript && (
          <div className="transcript form-wide">
            <strong>Ses transkripti</strong>
            <p>{voiceTranscript}</p>
            <span className="muted">
              Kaydetmeden önce aşağıdaki alanları düzenleyebilirsiniz.
            </span>
          </div>
        )}
        <Field
          label="Plaka"
          {...register('plate')}
          error={errors.plate?.message as string}
        />
        <Field
          label="Kilometre"
          type="number"
          {...register('mileage')}
          error={errors.mileage?.message as string}
        />
        <Field
          label="Telefon"
          {...register('phone')}
          error={errors.phone?.message as string}
        />
        <Field label="Müşteri adı" {...register('optionalCustomerName')} />
        <TextArea
          label="Yapılan işler (madde madde)"
          {...register('completedWork')}
          error={errors.completedWork?.message as string}
        />
        <TextArea
          label="Sonraki bakım işleri (madde madde)"
          {...register('futureWork')}
        />
        <Field
          label="Sonraki bakım kilometresi"
          type="number"
          {...register('nextServiceMileage')}
        />
        <Field
          label="Sonraki bakım tarihi"
          type="date"
          {...register('nextServiceDate')}
        />
        <TextArea label="Özel servis notu" {...register('privateNote')} />
        <label className="check">
          <input type="checkbox" {...register('consentGranted')} /> Müşterinin
          bakım hatırlatma mesajı almayı kabul ettiğini onaylıyorum.
        </label>
        {error && <div className="alert">Kayıt oluşturulamadı.</div>}
        {data && (
          <div className="success form-wide">
            <p>Bakım kaydı oluşturuldu.</p>
            {data.data.qrUrl && (
              <a href={data.data.qrUrl} target="_blank" rel="noreferrer">
                QR bağlantısını aç
              </a>
            )}
            {data.data.vehicle?.qrCodeUrl && (
              <img
                className="qr-preview"
                src={data.data.vehicle.qrCodeUrl}
                alt="Araç QR kodu"
              />
            )}
            {data.data.qrUrl && (
              <div className="share-actions">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Araç bakım QR kodunuz: ${data.data.qrUrl}`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button type="button" icon={<MessageCircle size={18} />}>
                    WhatsApp'ta Paylaş
                  </Button>
                </a>
                {'share' in navigator && (
                  <Button
                    type="button"
                    variant="secondary"
                    icon={<Share2 size={18} />}
                    onClick={() =>
                      navigator.share({
                        title: 'Araç bakım kaydı',
                        url: data.data.qrUrl,
                      })
                    }
                  >
                    Paylaş
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
        <Button disabled={isLoading} icon={<Save size={18} />}>
          {isLoading ? 'Kaydediliyor' : 'Kaydet'}
        </Button>
      </form>
      {voiceOpen && (
        <VoiceRecorder
          onClose={() => setVoiceOpen(false)}
          onApply={applyVoice}
        />
      )}
    </div>
  )
}
