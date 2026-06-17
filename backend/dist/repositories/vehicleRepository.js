import { Op } from "sequelize";
import { Vehicle, VehicleContact, ServiceRecord } from "../models/index.js";
import { normalizePhone, normalizePlate } from "../utils/normalizers.js";
export class VehicleRepository {
    findByPlate(workshopId, plate) {
        return Vehicle.findOne({ where: { workshopId, normalizedPlate: normalizePlate(plate) } });
    }
    async search(workshopId, query) {
        const normalizedPlate = normalizePlate(query);
        const normalizedPhone = normalizePhone(query);
        return Vehicle.findAll({
            where: {
                workshopId,
                [Op.or]: [
                    { normalizedPlate: { [Op.like]: `%${normalizedPlate}%` } },
                    { optionalCustomerName: { [Op.like]: `%${query}%` } }
                ]
            },
            include: [{ model: VehicleContact, where: { normalizedPhone: { [Op.like]: `%${normalizedPhone}%` } }, required: false }],
            limit: 25,
            order: [["updatedAt", "DESC"]]
        });
    }
    getVehicleWithRecords(workshopId, id) {
        return Vehicle.findOne({
            where: { id, workshopId },
            include: [{ model: VehicleContact }, { model: ServiceRecord }],
            order: [[ServiceRecord, "serviceDate", "DESC"]]
        });
    }
}
