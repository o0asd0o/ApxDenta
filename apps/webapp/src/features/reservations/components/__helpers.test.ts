import { describe, expect, it, vi } from 'vitest';

import {
  formatTreatmentDuration,
  getReservationConflict,
  isReservationRangeAvailable,
  mapApiDoctorToReservationDoctor,
  mapApiPatientToReservationPatient,
  mapApiPeripheralSetToPeripheralSet,
  mapApiReservationToReservation,
  mapApiTreatmentToTreatmentOption,
  markPeripheralSetAvailability,
  treatmentHoursToMinutes,
} from './__helpers';
import type { Reservation } from './types';

const baseDoctor = {
  id: 'doctor-1',
  firstName: 'Soap',
  lastName: 'Mactavish',
  position: 'Dentist',
};

const basePatient = {
  id: 'patient-1',
  name: 'Rafli Jainudin',
  avatar: 'https://example.com/patient.png',
};

const baseTreatment = {
  id: 'treatment-1',
  name: 'General Checkup',
};

const makeReservation = (overrides: Partial<Reservation>): Reservation => ({
  id: 'reservation-base',
  startTime: new Date('2026-06-12T01:00:00.000Z'),
  endTime: new Date('2026-06-12T02:00:00.000Z'),
  duration: 60,
  status: 'PENDING',
  doctor: {
    id: 'doctor-1',
    firstName: 'Soap',
    lastName: 'Mactavish',
    position: 'Dentist',
    todayAppointments: 0,
    isAvailable: true,
    assignedTreatmentIds: [],
  },
  patient: { id: 'patient-1', name: 'Rafli Jainudin' },
  treatment: { id: 'treatment-1', name: 'General Checkup' },
  peripheralSet: null,
  ...overrides,
});

describe('reservation API mapping helpers', () => {
  it('resolves staff photo keys and handles missing specialty and position', () => {
    vi.stubEnv('VITE_PUBLIC_CDN_URL', 'https://cdn.example.com/');

    try {
      const doctor = mapApiDoctorToReservationDoctor({
        ...baseDoctor,
        position: 'N/A',
        specialistRecord: null,
        avatar: { url: '/staff/photo.png' },
      });

      expect(doctor.avatar).toBe('https://cdn.example.com/staff/photo.png');
      expect(doctor.position).toBe('Dentist');
      expect(doctor.specialty).toBeUndefined();
    } finally {
      vi.unstubAllEnvs();
    }
  });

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
      doctor: { ...baseDoctor, avatar: 'https://example.com/doctor.png' },
      patient: basePatient,
      treatment: baseTreatment,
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
      peripheralSet: null,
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

describe('treatment duration boundary', () => {
  it('converts hour-stored treatment durations to whole minutes', () => {
    expect(treatmentHoursToMinutes(0.5)).toBe(30);
    expect(treatmentHoursToMinutes(1)).toBe(60);
    expect(treatmentHoursToMinutes(1.5)).toBe(90);
    expect(treatmentHoursToMinutes(2)).toBe(120);
    expect(treatmentHoursToMinutes(3)).toBe(180);
  });

  it('floors sub-30-minute treatments up to the 30-minute tile minimum', () => {
    expect(treatmentHoursToMinutes(0.1)).toBe(30);
  });
});

describe('peripheral set conflict boundary', () => {
  const startTime = new Date('2026-06-12T01:00:00.000Z');
  const endTime = new Date('2026-06-12T02:00:00.000Z');

  it('does not flag a conflict on a different peripheral set', () => {
    const reservations: Reservation[] = [
      makeReservation({
        id: 'existing',
        startTime: new Date('2026-06-12T01:00:00.000Z'),
        endTime: new Date('2026-06-12T02:00:00.000Z'),
        peripheralSet: {
          id: 'set-A',
          name: 'Chair A',
          isActive: true,
        },
      }),
    ];

    expect(
      getReservationConflict({
        doctorId: 'doctor-1',
        startTime,
        endTime,
        reservations,
        peripheralSetId: 'set-B',
      }),
    ).toBeUndefined();

    expect(
      isReservationRangeAvailable({
        doctorId: 'doctor-1',
        startTime,
        endTime,
        reservations,
        peripheralSetId: 'set-B',
      }),
    ).toBe(true);
  });

  it('flags a conflict on the same peripheral set even for a different doctor', () => {
    const reservations: Reservation[] = [
      makeReservation({
        id: 'existing',
        startTime: new Date('2026-06-12T01:00:00.000Z'),
        endTime: new Date('2026-06-12T02:00:00.000Z'),
        doctor: {
          id: 'doctor-2',
          firstName: 'Other',
          lastName: 'Doctor',
          position: 'Dentist',
          todayAppointments: 0,
          isAvailable: true,
          assignedTreatmentIds: [],
        },
        peripheralSet: {
          id: 'set-A',
          name: 'Chair A',
          isActive: true,
        },
      }),
    ];

    expect(
      getReservationConflict({
        doctorId: 'doctor-1',
        startTime,
        endTime,
        reservations,
        peripheralSetId: 'set-A',
      }),
    ).toBeDefined();
  });
});

describe('peripheral set availability marking', () => {
  it('marks only sets with overlapping reservations as occupied', () => {
    const startTime = new Date('2026-06-12T01:00:00.000Z');
    const endTime = new Date('2026-06-12T02:00:00.000Z');

    const sets = [
      mapApiPeripheralSetToPeripheralSet({
        id: 'set-A',
        name: 'Chair A',
        assignedUnits: [
          {
            id: 'unit-1',
            identifier: 'CH-01',
            peripheralName: 'Treatment Chair',
            peripheralSku: 'SKU-CH-01',
          },
        ],
      }),
      mapApiPeripheralSetToPeripheralSet({
        id: 'set-B',
        name: 'Chair B',
      }),
    ];

    expect(sets[0]?.assignedUnits).toEqual([
      {
        id: 'unit-1',
        identifier: 'CH-01',
        peripheralName: 'Treatment Chair',
        peripheralSku: 'SKU-CH-01',
      },
    ]);
    expect(sets[1]?.assignedUnits).toEqual([]);

    const reservations: Reservation[] = [
      makeReservation({
        id: 'existing',
        startTime: new Date('2026-06-12T01:30:00.000Z'),
        endTime: new Date('2026-06-12T02:30:00.000Z'),
        peripheralSet: {
          id: 'set-A',
          name: 'Chair A',
          isActive: true,
        },
      }),
    ];

    const marked = markPeripheralSetAvailability(
      sets,
      startTime,
      endTime,
      reservations,
    );

    expect(marked.find((s) => s.id === 'set-A')?.isAvailable).toBe(false);
    expect(marked.find((s) => s.id === 'set-B')?.isAvailable).toBe(true);
  });
});
