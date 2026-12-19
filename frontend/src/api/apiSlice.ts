import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '../app/store'

const baseUrl = import.meta.env.VITE_API_URL ?? '/api'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['Vehicle', 'ServiceRecord', 'Reminder', 'Settings'],
  endpoints: (builder) => ({
    login: builder.mutation<any, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    me: builder.query<any, void>({ query: () => '/auth/me' }),
    createServiceRecord: builder.mutation<any, any>({
      query: (body) => ({ url: '/service-records', method: 'POST', body }),
      invalidatesTags: ['Vehicle', 'ServiceRecord', 'Reminder'],
    }),
    serviceRecords: builder.query<any, void>({
      query: () => '/service-records',
      providesTags: ['ServiceRecord'],
    }),
    vehicles: builder.query<any, void>({
      query: () => '/vehicles',
      providesTags: ['Vehicle'],
    }),
    searchVehicles: builder.query<any, string>({
      query: (q) => `/vehicles/search?q=${encodeURIComponent(q)}`,
    }),
    vehicle: builder.query<any, string>({
      query: (id) => `/vehicles/${id}`,
      providesTags: ['Vehicle'],
    }),
    vehicleQr: builder.query<any, string>({
      query: (id) => `/vehicles/${id}/qr`,
    }),
    reminders: builder.query<any, void>({
      query: () => '/reminders',
      providesTags: ['Reminder'],
    }),
    todayReminders: builder.query<any, void>({
      query: () => '/reminders/today',
      providesTags: ['Reminder'],
    }),
    upcomingReminders: builder.query<any, void>({
      query: () => '/reminders/upcoming',
      providesTags: ['Reminder'],
    }),
    openWhatsapp: builder.mutation<any, number>({
      query: (id) => ({
        url: `/reminders/${id}/open-whatsapp`,
        method: 'POST',
      }),
      invalidatesTags: ['Reminder'],
    }),
    markSent: builder.mutation<any, number>({
      query: (id) => ({ url: `/reminders/${id}/mark-sent`, method: 'POST' }),
      invalidatesTags: ['Reminder'],
    }),
    cancelReminder: builder.mutation<any, number>({
      query: (id) => ({ url: `/reminders/${id}/cancel`, method: 'POST' }),
      invalidatesTags: ['Reminder'],
    }),
    settings: builder.query<any, void>({
      query: () => '/workshop/settings',
      providesTags: ['Settings'],
    }),
    updateSettings: builder.mutation<any, any>({
      query: (body) => ({ url: '/workshop/settings', method: 'PUT', body }),
      invalidatesTags: ['Settings'],
    }),
    publicVehicle: builder.query<any, string>({
      query: (token) => `/public/vehicles/${token}`,
    }),
    uploadVoice: builder.mutation<any, FormData>({
      query: (body) => ({ url: '/voice/upload', method: 'POST', body }),
    }),
    transcribeVoice: builder.mutation<any, number>({
      query: (id) => ({ url: `/voice/${id}/transcribe`, method: 'POST' }),
    }),
  }),
})

export const {
  useLoginMutation,
  useCreateServiceRecordMutation,
  useServiceRecordsQuery,
  useVehiclesQuery,
  useSearchVehiclesQuery,
  useVehicleQuery,
  useVehicleQrQuery,
  useRemindersQuery,
  useTodayRemindersQuery,
  useUpcomingRemindersQuery,
  useOpenWhatsappMutation,
  useMarkSentMutation,
  useCancelReminderMutation,
  useSettingsQuery,
  useUpdateSettingsMutation,
  usePublicVehicleQuery,
  useUploadVoiceMutation,
  useTranscribeVoiceMutation,
} = api
