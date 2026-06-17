import bcrypt from "bcrypt";
import { ServiceRecordService } from "../services/serviceRecordService.js";
import { ServiceRecord, User, Vehicle, Workshop } from "../models/index.js";
import { normalizePlate } from "../utils/normalizers.js";
export async function seedDemoData() {
    const adminHash = await bcrypt.hash("Admin123!", 10);
    await User.findOrCreate({
        where: { email: "admin@example.com" },
        defaults: { name: "Admin", email: "admin@example.com", passwordHash: adminHash, role: "ADMIN", workshopId: null, isActive: true }
    });
    const [workshop] = await Workshop.findOrCreate({
        where: { slug: "abc-oto-servis" },
        defaults: { name: "ABC Oto Servis", slug: "abc-oto-servis", phone: "0212 000 00 00", whatsappPhone: "905321234567", address: "İstanbul", isActive: true }
    });
    const userHash = await bcrypt.hash("Usta123!", 10);
    const [user] = await User.findOrCreate({
        where: { email: "usta@example.com" },
        defaults: { name: "Usta", email: "usta@example.com", passwordHash: userHash, role: "WORKSHOP_USER", workshopId: workshop.id, isActive: true }
    });
    const existingVehicle = await Vehicle.findOne({ where: { workshopId: workshop.id, normalizedPlate: normalizePlate("34 ABC 123") } });
    const existingRecord = existingVehicle ? await ServiceRecord.findOne({ where: { workshopId: workshop.id, vehicleId: existingVehicle.id } }) : null;
    if (existingRecord)
        return;
    await new ServiceRecordService().create({
        workshopId: workshop.id,
        userId: user.id,
        plate: "34 ABC 123",
        mileage: 126000,
        phone: "05321234567",
        optionalCustomerName: "Örnek Müşteri",
        completedWork: "Motor yağı ve filtreler değiştirildi.",
        futureWork: "Ön fren balataları kontrol edilecek.",
        nextServiceMileage: 136000,
        nextServiceDate: new Date("2027-03-01T00:00:00.000Z"),
        consentGranted: true
    }).catch(() => undefined);
}
