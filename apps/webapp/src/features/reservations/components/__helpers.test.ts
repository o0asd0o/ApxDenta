import { describe, expect, it } from 'vitest';
import {
  formatTreatmentDuration,
  mapApiDoctorToReservationDoctor,
  mapApiPatientToReservationPatient,
  mapApiReservationToReservation,
  mapApiTreatmentToTreatmentOption,
} from './__helpers';

describe('reservation API mapping helpers', () => {
  it('maps a calendar API reservation into the existing calendar DTO', () => {
    const startTime = new Date('2026-06-12T01:00:00.000Z');
    const endTime = new Date('2026-06-12T02:00:00.000Z');

    const reservation = mapApiReservationToReservation({
      id: 'reservation-1',
      startTime,
      endTime,
      duration: 60,
      status: 'PENDING',
      note: 'WAITING PAYMENT',
      doctor: {
        id: 'doctor-1',
        firstName: 'Soap',
        lastName: 'Mactavish',
        position: 'Dentist',
        avatar: 'https://example.com/doctor.png',
      },
      patient: {
        id: 'patient-1',
        name: 'Rafli Jainudin',
        avatar: 'https://example.com/patient.png',
      },
      treatment: {
        id: 'treatment-1',
        name: 'General Checkup',
      },
    });

    expect(reservation).toEqual({
      id: 'reservation-1',
      startTime,
      endTime,
      duration: 60,
      status: 'PENDING',
      note: 'WAITING PAYMENT',
      doctor: {
        id: 'doctor-1',
        firstName: 'Soap',
        lastName: 'Mactavish',
        position: 'Dentist',
        avatar: 'https://example.com/doctor.png',
        todayAppointments: 0,
        isAvailable: true,
        assignedTreatmentIds: [],
      },
      patient: {
        id: 'patient-1',
        name: 'Rafli Jainudin',
        avatar: 'https://example.com/patient.png',
      },
      treatment: {
        id: 'treatment-1',
        name: 'General Checkup',
      },
    });
  });

  it('returns null for incomplete reservation rows instead of rendering broken cards', () => {
    const reservation = mapApiReservationToReservation({
      id: 'reservation-1',
      startTime: new Date('2026-06-12T01:00:00.000Z'),
      endTime: new Date('2026-06-12T02:00:00.000Z'),
      duration: 60,
      status: 'PENDING',
      note: null,
      doctor: null,
      patient: { id: 'patient-1', name: 'Rafli Jainudin', avatar: null },
      treatment: { id: 'treatment-1', name: 'General Checkup' },
    });

    expect(reservation).toBeNull();
  });

  it('maps option queries into reservation form options', () => {
    expect(
      mapApiDoctorToReservationDoctor({
        id: 'doctor-1',
        firstName: 'Soap',
        lastName: 'Mactavish',
        position: 'Dentist',
        status: 'ACTIVE',
        avatar: { url: 'https://example.com/doctor.png' },
        assignedServices: [{ id: 'treatment-1', name: 'General Checkup' }],
      }),
    ).toMatchObject({
      id: 'doctor-1',
      isAvailable: true,
      avatar: 'https://example.com/doctor.png',
      assignedTreatmentIds: ['treatment-1'],
    });

    expect(
      mapApiPatientToReservationPatient({
        id: 'patient-1',
        firstName: 'Rafli',
        lastName: 'Jainudin',
        avatar: { url: 'https://example.com/patient.png' },
        email: 'rafli@example.com',
        phoneNumber: '+639123456789',
        age: 29,
        gender: 'MALE',
      }),
    ).toEqual({
      id: 'patient-1',
      name: 'Rafli Jainudin',
      avatar: 'https://example.com/patient.png',
      email: 'rafli@example.com',
      phoneNumber: '+639123456789',
      age: 29,
      gender: 'MALE',
    });

    expect(
      mapApiTreatmentToTreatmentOption({
        id: 'treatment-1',
        name: 'General Checkup',
        duration: 0.5,
        pricePerDuration: 500,
      }),
    ).toEqual({
      id: 'treatment-1',
      name: 'General Checkup',
      duration: 30,
      pricePerDuration: 500,
    });
  });

  it('formats reservation treatment option durations without noisy decimals', () => {
    expect(formatTreatmentDuration(30)).toBe('30m');
    expect(formatTreatmentDuration(60)).toBe('1hr');
    expect(formatTreatmentDuration(90)).toBe('1.5hr');
  });
});
