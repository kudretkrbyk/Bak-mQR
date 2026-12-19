import { created, ok } from '../utils/apiResponse.js';
import { ServiceRecordService } from '../services/serviceRecordService.js';
import { ServiceRecord, Vehicle } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';
const service = new ServiceRecordService();
export async function createServiceRecord(req, res) {
    if (!req.user?.workshopId)
        throw new AppError(403, 'Servis kullanıcısı gerekli.');
    return created(res, await service.create({
        ...req.body,
        workshopId: req.user.workshopId,
        userId: req.user.id,
    }), 'Bakım kaydı oluşturuldu.');
}
export async function listServiceRecords(req, res) {
    if (!req.user?.workshopId)
        throw new AppError(403, 'Servis kullanıcısı gerekli.');
    const rows = await ServiceRecord.findAll({
        where: { workshopId: req.user.workshopId },
        include: [Vehicle],
        order: [['serviceDate', 'DESC']],
        limit: 100,
    });
    return ok(res, rows, 'Bakım kayıtları.');
}
export async function getServiceRecord(req, res) {
    if (!req.user?.workshopId)
        throw new AppError(403, 'Servis kullanıcısı gerekli.');
    const row = await ServiceRecord.findOne({
        where: { id: req.params.id, workshopId: req.user.workshopId },
        include: [Vehicle],
    });
    if (!row)
        throw new AppError(404, 'Bakım kaydı bulunamadı.');
    return ok(res, row, 'Bakım kaydı.');
}
export async function updateServiceRecord(req, res) {
    if (!req.user?.workshopId)
        throw new AppError(403, 'Servis kullanıcısı gerekli.');
    const row = await ServiceRecord.findOne({
        where: { id: req.params.id, workshopId: req.user.workshopId },
    });
    if (!row)
        throw new AppError(404, 'Bakım kaydı bulunamadı.');
    await row.update({
        mileage: req.body.mileage,
        completedWork: req.body.completedWork,
        futureWork: req.body.futureWork,
        nextServiceMileage: req.body.nextServiceMileage,
        nextServiceDate: req.body.nextServiceDate,
        privateNote: req.body.privateNote,
    });
    return ok(res, row, 'Bakım kaydı güncellendi.');
}
export async function deleteServiceRecord(req, res) {
    if (!req.user?.workshopId)
        throw new AppError(403, 'Servis kullanıcısı gerekli.');
    const row = await ServiceRecord.findOne({
        where: { id: req.params.id, workshopId: req.user.workshopId },
    });
    if (!row)
        throw new AppError(404, 'Bakım kaydı bulunamadı.');
    await row.destroy();
    return ok(res, null, 'Bakım kaydı silindi.');
}
