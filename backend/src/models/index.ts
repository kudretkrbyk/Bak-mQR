import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

export class Workshop extends Model<any, any> {
  declare id: number
  declare name: string
  declare slug: string
  declare phone: string | null
  declare whatsappPhone: string | null
  declare address: string | null
  declare logoUrl: string | null
  declare isActive: boolean
  declare subscriptionPlan: string
  declare subscriptionStatus: string
}

Workshop.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: DataTypes.STRING,
    whatsappPhone: DataTypes.STRING,
    address: DataTypes.TEXT,
    logoUrl: DataTypes.STRING,
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    subscriptionPlan: { type: DataTypes.STRING, defaultValue: 'starter' },
    subscriptionStatus: { type: DataTypes.STRING, defaultValue: 'active' },
  },
  { sequelize, tableName: 'workshops', paranoid: true },
)

export class User extends Model<any, any> {
  declare id: number
  declare workshopId: number | null
  declare name: string
  declare email: string
  declare phone: string | null
  declare passwordHash: string
  declare role: 'ADMIN' | 'WORKSHOP_USER'
  declare isActive: boolean
  declare lastLoginAt: Date | null
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    workshopId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: DataTypes.STRING,
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('ADMIN', 'WORKSHOP_USER'), allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    lastLoginAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'users', paranoid: true },
)

export class Vehicle extends Model<any, any> {
  declare id: number
  declare workshopId: number
  declare plate: string
  declare normalizedPlate: string
  declare brand: string | null
  declare model: string | null
  declare year: number | null
  declare optionalCustomerName: string | null
  declare publicToken: string | null
  declare qrCodeUrl: string | null
  declare isActive: boolean
}

Vehicle.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    workshopId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    plate: { type: DataTypes.STRING, allowNull: false },
    normalizedPlate: { type: DataTypes.STRING, allowNull: false },
    brand: DataTypes.STRING,
    model: DataTypes.STRING,
    year: DataTypes.INTEGER,
    optionalCustomerName: DataTypes.STRING,
    publicToken: { type: DataTypes.STRING, unique: true },
    qrCodeUrl: DataTypes.TEXT,
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    tableName: 'vehicles',
    paranoid: true,
    indexes: [{ unique: true, fields: ['workshopId', 'normalizedPlate'] }],
  },
)

export class VehicleContact extends Model<any, any> {
  declare id: number
  declare vehicleId: number
  declare phone: string
  declare normalizedPhone: string
  declare isActive: boolean
  declare consentStatus: 'UNKNOWN' | 'GRANTED' | 'DENIED'
  declare consentDate: Date | null
}

VehicleContact.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    vehicleId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    normalizedPhone: { type: DataTypes.STRING, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    consentStatus: {
      type: DataTypes.ENUM('UNKNOWN', 'GRANTED', 'DENIED'),
      defaultValue: 'UNKNOWN',
    },
    consentDate: DataTypes.DATE,
  },
  { sequelize, tableName: 'vehicle_contacts', paranoid: true },
)

export class ServiceRecord extends Model<any, any> {
  declare id: number
  declare workshopId: number
  declare vehicleId: number
  declare serviceDate: Date
  declare mileage: number
  declare completedWork: string
  declare futureWork: string | null
  declare nextServiceMileage: number | null
  declare nextServiceDate: Date | null
  declare privateNote: string | null
  declare sourceType: 'MANUAL' | 'VOICE'
  declare rawTranscript: string | null
  declare normalizedTranscript: string | null
  declare voiceUploadId: number | null
  declare createdByUserId: number
}

ServiceRecord.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    workshopId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    vehicleId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    serviceDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    mileage: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    completedWork: { type: DataTypes.TEXT, allowNull: false },
    futureWork: DataTypes.TEXT,
    nextServiceMileage: DataTypes.INTEGER.UNSIGNED,
    nextServiceDate: DataTypes.DATE,
    privateNote: DataTypes.TEXT,
    sourceType: {
      type: DataTypes.ENUM('MANUAL', 'VOICE'),
      defaultValue: 'MANUAL',
    },
    rawTranscript: DataTypes.TEXT,
    normalizedTranscript: DataTypes.TEXT,
    voiceUploadId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    createdByUserId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'service_records', paranoid: true },
)

export class Reminder extends Model<any, any> {
  declare id: number
  declare workshopId: number
  declare vehicleId: number
  declare serviceRecordId: number
  declare vehicleContactId: number | null
  declare type: 'NEXT_SERVICE' | 'FOLLOW_UP' | 'MANUAL'
  declare scheduledAt: Date
  declare status:
    | 'PENDING'
    | 'READY'
    | 'OPENED'
    | 'SENT'
    | 'FAILED'
    | 'CANCELLED'
  declare channel: 'WHATSAPP_LINK' | 'WHATSAPP_API' | 'SMS'
  declare messageTemplateKey: string
  declare messageContent: string
  declare sentAt: Date | null
  declare failedAt: Date | null
  declare failureReason: string | null
}

Reminder.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    workshopId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    vehicleId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    serviceRecordId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    vehicleContactId: DataTypes.INTEGER.UNSIGNED,
    type: {
      type: DataTypes.ENUM('NEXT_SERVICE', 'FOLLOW_UP', 'MANUAL'),
      allowNull: false,
    },
    scheduledAt: { type: DataTypes.DATE, allowNull: false },
    status: {
      type: DataTypes.ENUM(
        'PENDING',
        'READY',
        'OPENED',
        'SENT',
        'FAILED',
        'CANCELLED',
      ),
      defaultValue: 'PENDING',
    },
    channel: {
      type: DataTypes.ENUM('WHATSAPP_LINK', 'WHATSAPP_API', 'SMS'),
      defaultValue: 'WHATSAPP_LINK',
    },
    messageTemplateKey: {
      type: DataTypes.STRING,
      defaultValue: 'next_service',
    },
    messageContent: { type: DataTypes.TEXT, allowNull: false },
    sentAt: DataTypes.DATE,
    failedAt: DataTypes.DATE,
    failureReason: DataTypes.TEXT,
  },
  {
    sequelize,
    tableName: 'reminders',
    paranoid: true,
    indexes: [
      { unique: true, fields: ['serviceRecordId', 'type', 'scheduledAt'] },
    ],
  },
)

export class MessageLog extends Model<any, any> {
  declare id: number
  declare reminderId: number
  declare workshopId: number
  declare channel: string
  declare provider: string
  declare parsedData: object | null
  declare providerMessageId: string | null
  declare status: string
  declare requestPayload: object | null
  declare responsePayload: object | null
}

MessageLog.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    reminderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    workshopId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    channel: { type: DataTypes.STRING, allowNull: false },
    provider: { type: DataTypes.STRING, allowNull: false },
    providerMessageId: DataTypes.STRING,
    status: { type: DataTypes.STRING, allowNull: false },
    requestPayload: DataTypes.JSON,
    responsePayload: DataTypes.JSON,
  },
  { sequelize, tableName: 'message_logs' },
)

export class VoiceUpload extends Model<any, any> {
  declare id: number
  declare workshopId: number
  declare userId: number
  declare filePath: string
  declare mimeType: string
  declare fileSize: number
  declare status: 'UPLOADED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  declare transcript: string | null
  declare rawTranscript: string | null
  declare normalizedTranscript: string | null
  declare parsedData: object | null
  declare provider: string
}

VoiceUpload.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    workshopId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    filePath: { type: DataTypes.STRING, allowNull: false },
    mimeType: { type: DataTypes.STRING, allowNull: false },
    fileSize: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    status: {
      type: DataTypes.ENUM('UPLOADED', 'PROCESSING', 'COMPLETED', 'FAILED'),
      defaultValue: 'UPLOADED',
    },
    transcript: DataTypes.TEXT,
    rawTranscript: DataTypes.TEXT,
    normalizedTranscript: DataTypes.TEXT,
    parsedData: DataTypes.JSON,
    provider: { type: DataTypes.STRING, defaultValue: 'mock' },
  },
  { sequelize, tableName: 'voice_uploads', paranoid: true },
)

Workshop.hasMany(User, { foreignKey: 'workshopId' })
User.belongsTo(Workshop, { foreignKey: 'workshopId' })
Workshop.hasMany(Vehicle, { foreignKey: 'workshopId' })
Workshop.hasMany(ServiceRecord, { foreignKey: 'workshopId' })
Workshop.hasMany(Reminder, { foreignKey: 'workshopId' })
Vehicle.belongsTo(Workshop, { foreignKey: 'workshopId' })
Vehicle.hasMany(VehicleContact, { foreignKey: 'vehicleId' })
Vehicle.hasMany(ServiceRecord, { foreignKey: 'vehicleId' })
Vehicle.hasMany(Reminder, { foreignKey: 'vehicleId' })
VehicleContact.belongsTo(Vehicle, { foreignKey: 'vehicleId' })
ServiceRecord.belongsTo(Vehicle, { foreignKey: 'vehicleId' })
ServiceRecord.belongsTo(Workshop, { foreignKey: 'workshopId' })
ServiceRecord.belongsTo(User, {
  as: 'createdBy',
  foreignKey: 'createdByUserId',
})
Reminder.belongsTo(Workshop, { foreignKey: 'workshopId' })
Reminder.belongsTo(Vehicle, { foreignKey: 'vehicleId' })
Reminder.belongsTo(ServiceRecord, { foreignKey: 'serviceRecordId' })
Reminder.belongsTo(VehicleContact, { foreignKey: 'vehicleContactId' })
MessageLog.belongsTo(Reminder, { foreignKey: 'reminderId' })
VoiceUpload.belongsTo(Workshop, { foreignKey: 'workshopId' })
VoiceUpload.belongsTo(User, { foreignKey: 'userId' })
ServiceRecord.belongsTo(VoiceUpload, { foreignKey: 'voiceUploadId' })
VoiceUpload.hasOne(ServiceRecord, { foreignKey: 'voiceUploadId' })
