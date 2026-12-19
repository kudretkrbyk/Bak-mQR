import { useRef, useState } from 'react'
import { Mic, Square, Trash2, Upload, X } from 'lucide-react'
import {
  useTranscribeVoiceMutation,
  useUploadVoiceMutation,
} from '../../api/apiSlice'
import { Button } from '../../components/Button'

export function VoiceRecorder({
  onClose,
  onApply,
}: {
  onClose: () => void
  onApply: (parsed: any, voiceUploadId: number, transcript: string) => void
}) {
  const recorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const [blob, setBlob] = useState<Blob | null>(null)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [transcript, setTranscript] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [uploadVoice, { isLoading: isUploading }] = useUploadVoiceMutation()
  const [transcribeVoice, { isLoading }] = useTranscribeVoiceMutation()

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunks.current = []
      recorder.current = new MediaRecorder(stream)
      recorder.current.ondataavailable = (event) =>
        chunks.current.push(event.data)
      recorder.current.onstop = () => {
        setBlob(new Blob(chunks.current, { type: 'audio/webm' }))
        stream.getTracks().forEach((track) => track.stop())
      }
      recorder.current.start()
      setErrorMessage('')
      setStartedAt(Date.now())
    } catch {
      setErrorMessage(
        'Mikrofon kullanılamadı. Tarayıcı ayarlarından mikrofon izni verip tekrar deneyin.',
      )
    }
  }

  function stop() {
    recorder.current?.stop()
    setStartedAt(null)
  }

  async function send() {
    if (!blob) return
    try {
      setErrorMessage('')
      const form = new FormData()
      form.append('audio', blob, 'maintenance.webm')
      const upload = await uploadVoice(form).unwrap()
      const result = await transcribeVoice(upload.data.id).unwrap()
      setTranscript(result.data.transcript)
      onApply(result.data.parsed, upload.data.id, result.data.transcript)
    } catch (error: any) {
      const message =
        error?.data?.message ?? error?.error ?? 'Ses kaydı işlenemedi.'
      setErrorMessage(message)
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="toolbar compact">
          <h2>Sesli Giriş</h2>
          <button type="button" className="icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="voice-actions">
          {!startedAt ? (
            <Button icon={<Mic size={18} />} onClick={start}>
              Kaydı Başlat
            </Button>
          ) : (
            <Button icon={<Square size={18} />} onClick={stop}>
              Kaydı Durdur
            </Button>
          )}
          <Button
            variant="secondary"
            icon={<Trash2 size={18} />}
            type="button"
            onClick={() => {
              setBlob(null)
              setTranscript('')
            }}
          >
            Kaydı Sil
          </Button>
          <Button
            icon={<Upload size={18} />}
            type="button"
            disabled={!blob || isUploading || isLoading}
            onClick={send}
          >
            {isUploading
              ? 'Yükleniyor'
              : isLoading
                ? 'İşleniyor'
                : "Backend'e Gönder"}
          </Button>
        </div>
        <p className="muted">
          {startedAt
            ? 'Kayıt alınıyor...'
            : blob
              ? 'Kayıt hazır.'
              : 'Mikrofon kaydı bekleniyor.'}
        </p>
        {errorMessage && <div className="alert">{errorMessage}</div>}
        {transcript && <div className="transcript">{transcript}</div>}
      </div>
    </div>
  )
}
