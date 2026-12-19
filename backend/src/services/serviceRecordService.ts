import { Transaction } from 'sequelize'
import { sequelize } from '../config/database.js'
import { logger } from '../config/logger.js'
import {
  Reminder,
  ServiceRecord,
  Vehicle,
  VehicleContact,
  VoiceUpload,
  Workshop,
} from '../models/index.js'
import {
  formatPlate,
  normalizePhone,
  normalizePlate,
} from '../utils/normalizers.js'
import { createPublicToken } from '../utils/token.js'
import { generateQrDataUrl, publicVehicleUrl } from './qrService.js'
import { buildReminderMessage } from './messageProviders.js'

type CreateInput = {
  workshopId: number
  userId: number
  plate: string
  mileage: number
  phone: string
  optionalCustomerName?: string | null
  completedWork: string
  futureWork?: string | null
  nextServiceMileage?: number | null
  nextServiceDate?: Date | null
  privateNote?: string | null
  sourceType?: 'MANUAL' | 'VOICE'
  rawTranscript?: string | null
  normalizedTranscript?: string | null
  consentGranted?: boolean
  voiceUploadId?: number | null
}

export class ServiceRecordService {
  async create(input: CreateInput) {
    return sequelize.transaction(async (transaction) => {
      const workshop = await Workshop.findByPk(input.workshopId, {
        transaction,
      })
      if (!workshop) throw new Error('Servis bulunamadı.')

      const vehicle = await this.findOrCreateVehicle(input, transaction)
      const contact = await this.upsertContact(vehicle.id, input, transaction)
      const serviceRecord = await ServiceRecord.create(
        {
          workshopId: input.workshopId,
          vehicleId: vehicle.id,
          mileage: input.mileage,
          completedWork: input.completedWork,
          futureWork: input.futureWork ?? null,
          nextServiceMileage: input.nextServiceMileage ?? null,
          nextServiceDate: input.nextServiceDate ?? null,
          privateNote: input.privateNote ?? null,
          sourceType: input.sourceType ?? 'MANUAL',
          rawTranscript: input.rawTranscript ?? null,
          normalizedTranscript: input.normalizedTranscript ?? null,
          voiceUploadId: input.voiceUploadId ?? null,
          createdByUserId: input.userId,
        },
        { transaction },
      )

      if (input.voiceUploadId) {
        const voiceUpload = await VoiceUpload.findOne({
          where: { id: input.voiceUploadId, workshopId: input.workshopId },
          transaction,
        })
        if (!voiceUpload) throw new Error('Ses kaydı bulunamadı.')
        await voiceUpload.update({ status: 'COMPLETED' }, { transaction })
      }

      const reminder = await this.createInitialReminder(
        workshop,
        vehicle,
        contact,
        serviceRecord,
        transaction,
      )
      logger.info(
        {
          workshopId: input.workshopId,
          vehicleId: vehicle.id,
          serviceRecordId: serviceRecord.id,
        },
        'service record created',
      )
      return {
        vehicle,
        serviceRecord,
        qrUrl: vehicle.publicToken
          ? publicVehicleUrl(vehicle.publicToken)
          : null,
        reminder,
      }
    })
  }

  private async findOrCreateVehicle(
    input: CreateInput,
    transaction: Transaction,
  ) {
    const normalizedPlate = normalizePlate(input.plate)
    const [vehicle] = await Vehicle.findOrCreate({
      where: { workshopId: input.workshopId, normalizedPlate },
      defaults: {
        workshopId: input.workshopId,
        plate: formatPlate(input.plate),
        normalizedPlate,
        optionalCustomerName: input.optionalCustomerName ?? null,
        publicToken: createPublicToken(),
      },
      transaction,
    })

    const updates: Partial<Vehicle> = {}
    if (!vehicle.publicToken) updates.publicToken = createPublicToken()
    if (!vehicle.qrCodeUrl && (updates.publicToken || vehicle.publicToken))
      updates.qrCodeUrl = await generateQrDataUrl(
        updates.publicToken ?? vehicle.publicToken!,
      )
    if (input.optionalCustomerName)
      updates.optionalCustomerName = input.optionalCustomerName
    if (Object.keys(updates).length)
      await vehicle.update(updates, { transaction })
    return vehicle
  }

  private async upsertContact(
    vehicleId: number,
    input: CreateInput,
    transaction: Transaction,
  ) {
    const normalizedPhone = normalizePhone(input.phone)
    let contact = await VehicleContact.findOne({
      where: { vehicleId, normalizedPhone },
      transaction,
    })
    if (contact) {
      await contact.update(
        { isActive: true, phone: input.phone },
        { transaction },
      )
      return contact
    }

    await VehicleContact.update(
      { isActive: false },
      { where: { vehicleId }, transaction },
    )
    contact = await VehicleContact.create(
      {
        vehicleId,
        phone: input.phone,
        normalizedPhone,
        isActive: true,
        consentStatus: input.consentGranted ? 'GRANTED' : 'UNKNOWN',
        consentDate: input.consentGranted ? new Date() : null,
      },
      { transaction },
    )
    return contact
  }

  private async createInitialReminder(
    workshop: Workshop,
    vehicle: Vehicle,
    contact: VehicleContact,
    record: ServiceRecord,
    transaction: Transaction,
  ) {
    if (!record.nextServiceDate) return null
    const scheduledAt = new Date(record.nextServiceDate)
    scheduledAt.setUTCDate(scheduledAt.getUTCDate() - 30)
    const [reminder] = await Reminder.findOrCreate({
      where: { serviceRecordId: record.id, type: 'NEXT_SERVICE', scheduledAt },
      defaults: {
        workshopId: workshop.id,
        vehicleId: vehicle.id,
        serviceRecordId: record.id,
        vehicleContactId: contact.id,
        type: 'NEXT_SERVICE',
        scheduledAt,
        status: scheduledAt <= new Date() ? 'READY' : 'PENDING',
        channel: 'WHATSAPP_LINK',
        messageTemplateKey: 'next_service_30d',
        messageContent: buildReminderMessage(workshop, vehicle, record),
      },
      transaction,
    })
    return reminder
  }
}
