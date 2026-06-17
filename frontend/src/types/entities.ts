export type Vehicle = {
  id: number;
  plate: string;
  optionalCustomerName?: string;
  publicToken?: string;
  qrCodeUrl?: string;
};

export type Reminder = {
  id: number;
  scheduledAt: string;
  status: string;
  messageContent: string;
  Vehicle?: Vehicle;
};
