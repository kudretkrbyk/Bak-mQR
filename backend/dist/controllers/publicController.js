import { ServiceRecord, Vehicle, Workshop } from "../models/index.js";
import { ok } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";
import { maskPlate } from "../utils/normalizers.js";
import { generateQrDataUrl, publicVehicleUrl } from "../services/qrService.js";
export async function publicVehicle(req, res) {
    const vehicle = await Vehicle.findOne({
        where: { publicToken: req.params.publicToken },
        include: [Workshop, { model: ServiceRecord, order: [["serviceDate", "DESC"]] }]
    });
    if (!vehicle)
        throw new AppError(404, "Araç bulunamadı.");
    const workshop = vehicle.get("Workshop");
    const records = await ServiceRecord.findAll({ where: { vehicleId: vehicle.id }, order: [["serviceDate", "DESC"]] });
    const last = records[0];
    return ok(res, {
        workshop: {
            name: workshop.name,
            phone: workshop.phone,
            whatsappPhone: workshop.whatsappPhone,
            address: workshop.address,
            logoUrl: workshop.logoUrl
        },
        vehicle: {
            plate: maskPlate(vehicle.plate),
            publicUrl: publicVehicleUrl(vehicle.publicToken)
        },
        lastService: last ? {
            serviceDate: last.serviceDate,
            mileage: last.mileage,
            completedWork: last.completedWork,
            futureWork: last.futureWork,
            nextServiceMileage: last.nextServiceMileage,
            nextServiceDate: last.nextServiceDate
        } : null,
        history: records.map((record) => ({
            serviceDate: record.serviceDate,
            mileage: record.mileage,
            completedWork: record.completedWork,
            futureWork: record.futureWork,
            nextServiceMileage: record.nextServiceMileage,
            nextServiceDate: record.nextServiceDate
        }))
    }, "Public araç bilgisi.");
}
export async function publicQr(req, res) {
    const publicToken = String(req.params.publicToken);
    return ok(res, { qrCodeUrl: await generateQrDataUrl(publicToken), qrUrl: publicVehicleUrl(publicToken) }, "QR kod.");
}
