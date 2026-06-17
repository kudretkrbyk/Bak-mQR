export function ok(res, data, message = "İşlem başarılı.") {
    return res.json({ success: true, data, message });
}
export function created(res, data, message = "Kayıt oluşturuldu.") {
    return res.status(201).json({ success: true, data, message });
}
