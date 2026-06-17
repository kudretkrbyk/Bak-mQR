import { Response } from "express";

export function ok<T>(res: Response, data: T, message = "İşlem başarılı.") {
  return res.json({ success: true, data, message });
}

export function created<T>(res: Response, data: T, message = "Kayıt oluşturuldu.") {
  return res.status(201).json({ success: true, data, message });
}
