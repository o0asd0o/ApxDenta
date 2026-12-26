import type { AppRouter } from '@repo/domain/server';
import {
  saveCheckupDraftSchema,
  saveRecordDraftSchema,
  saveMedicalRecordSchema,
  finishReservationSchema,
  type SaveMedicalRecordInput,
} from '@repo/schemas';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createTRPCClient } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TRPCProvider } from '@/lib/trpc';

import type { Reservation } from '../components/types';
import { initialDraft } from './__helpers';
import type { CheckupData } from './__types';
import { AgreementDocuments } from './AgreementDocuments';
import { MedicalCheckup } from './MedicalCheckup';
import { ReservationDetail } from './ReservationDetail';
import { ReservationOverview } from './ReservationOverview';

type CheckupQueryResult = { data: CheckupData };

type SaveDraftResult = { data: { reservationId: string } };

type TrpcObserverResult = CheckupQueryResult | SaveDraftResult;

const useDesktopViewport = () => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024,
  });
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
};

const ownerViewer = {
  role: 'owner' as const,
  staffId: null,
  staffType: null,
  permissions: {
    clinic: true,
    billing: true,
    finance: true,
    physicalAsset: true,
    staff: true,
    treatmentsManage: true,
    clinicalRecords: true,
  },
};

const doctorViewer = {
  role: 'doctor' as const,
  staffId: 'doctor',
  staffType: 'DOCTOR' as const,
  permissions: {
    clinic: true,
    billing: false,
    finance: false,
    physicalAsset: false,
    staff: false,
    treatmentsManage: false,
    clinicalRecords: true,
  },
};

const genStaffViewer = {
  role: 'genStaff' as const,
  staffId: 'desk',
  staffType: 'STAFF' as const,
  permissions: {
    clinic: true,
    billing: true,
    finance: false,
    physicalAsset: true,
    staff: false,
    treatmentsManage: false,
    clinicalRecords: false,
  },
};

const data: CheckupData = {
  progress: undefined,
  recordProgress: undefined,
  billingAccess: { canCreate: true, canUpdate: true },
  canViewPrices: true,
  canEditClinical: true,
  bills: [],
  reservation: {
    age: 30,
    email: 'test@example.invalid',
    gender: 'MALE',
    phoneNumber: '000',
    address: 'Sample',
    note: null,
    staffId: 'doctor',
    startTime: new Date(),
    patientId: 'patient',
    status: 'ENCOUNTER',
    firstName: 'Test',
    lastName: 'Patient',
    lastDentalVisit: 'A_YEAR_AGO',
    dentalCareStart: 'TEENAGER',
    washTeethFrequency: 'TWICE',
    oralHygieneDuration: 'AROUND_1_MINUTE',
    changeToothBrushFrequency: 'EVERY_YEAR',
    usingMouthWash: false,
    usingDentalFloss: true,
  },
  dentist: { firstName: 'Test', lastName: 'Doctor' },
  toothHistory: [
    {
      id: 'item',
      medicalCheckupId: 'prior',
      toothNumber: 18,
      toothConditionId: 'condition',
      treatmentId: 'filling',
      note: 'Review',
      status: 'PENDING',
      unapprovedReason: null,
      firstName: 'Test',
      lastName: 'Doctor',
      startTime: new Date(),
      name: 'Filling',
    },
  ],
  editable: true,
  current: undefined,
  history: {
    id: 'prior',
    occlusi: 'NORMAL',
    torusPalatinus: 'NO',
    torusMandibularis: 'NO',
    palatum: 'NO',
    diastema: '',
    anomalous: '',
    othersNotListed: '',
    allergies: ['Pollen'],
    particularSickness: ['Heart disease'],
  },
  treatments: [
    {
      id: 'filling',
      name: 'Filling',
      category: 'MEDICAL_SERVICE',
      visitType: 'SINGLE_VISIT',
      visits: [],
    },
  ],
  conditions: [{ id: 'condition', code: 'car', name: 'Caries' }],
};

beforeEach(useDesktopViewport);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('reservation details', () => {
  const reservation: Reservation = {
    id: 'visit',
    status: 'ENCOUNTER',
    startTime: new Date(),
    endTime: new Date(),
    duration: 60,
    patient: { id: 'patient', name: 'Test Patient' },
    doctor: {
      ...data.dentist,
      id: 'doctor',
      position: 'Dentist',
      todayAppointments: 1,
      isAvailable: true,
      assignedTreatmentIds: ['filling'],
    },
    treatment: { id: 'filling', name: 'Tooth filling' },
  };

  const props = {
    reservation,
    fetching: false,
    saving: false,
    resetError: vi.fn(),
    onUpdate: vi.fn(),
    onOpenPanel: vi.fn(),
  };

  it('allows a medical record after a registered visit with a submitted checkup and finishes after summary review', async () => {
    const startTime = new Date('2020-01-01T08:30:00Z');
    const endTime = new Date('2020-01-01T09:00:00Z');

    if (!data.history) throw new Error('Missing fixture');

    const current: NonNullable<CheckupData['current']> = {
      ...data.history,
      id: 'checkup',
      status: 'LATEST',
      reservationId: 'visit',
      patientRefId: 'patient',
      createdAt: startTime,
      updatedAt: endTime,
      record: null,
      recordedAt: null,
      recordedById: null,
      bloodPressureMm: 120,
      bloodPressureHg: 80,
      medicalServices: [
        {
          id: 'tooth',
          name: 'Filling',
          treatmentId: 'filling',
          approved: true,
          status: 'PENDING',
          toothNumber: 18,
          toothConditionId: 'condition',
          note: null,
          unapprovedReason: null,
        },
      ],
      cosmeticServices: [
        {
          id: 'arch',
          name: 'Cleaning',
          treatmentId: 'cleaning',
          approved: true,
          maxilla: true,
          mandible: true,
          condition: null,
          unapprovedReason: null,
        },
      ],
    };

    let detail: CheckupData = {
      ...data,
      current,
      reservation: { ...data.reservation, status: 'PENDING', startTime },
    };

    const writes: SaveMedicalRecordInput[] = [];
    const client = new QueryClient();

    const trpcClient = createTRPCClient<AppRouter>({
      links: [
        () =>
          ({ op }) =>
            observable((observer) => {
              if (op.path === 'staffs.getViewerContext')
                observer.next({ result: { data: { data: ownerViewer } } });
              else if (op.path === 'reservations.getMedicalCheckup')
                observer.next({ result: { data: { data: detail } } });
              else if (op.path === 'reservations.getRecordOptions')
                observer.next({
                  result: {
                    data: {
                      data: {
                        canViewPrices: true,
                        prices: [
                          { id: 'filling', price: 500 },
                          { id: 'cleaning', price: 350 },
                        ],
                        components: [{ id: 'c', name: 'Composite' }],
                        medicines: [],
                        defaults: [
                          {
                            id: 'c',
                            quantity: 1,
                            free: true,
                            freeUpTo: 2,
                            treatmentId: 'filling',
                          },
                        ],
                      },
                    },
                  },
                });
              else {
                if (op.path === 'reservations.saveRecordDraft') {
                  const { progress } = saveRecordDraftSchema.parse(op.input);
                  detail = { ...detail, recordProgress: progress };
                } else if (op.path === 'reservations.saveMedicalRecord') {
                  const saved = saveMedicalRecordSchema.parse(op.input);
                  writes.push(saved);
                  detail = {
                    ...detail,
                    recordProgress: undefined,
                    editable: false,
                    current: {
                      ...current,
                      record: { outcomes: saved.outcomes, summary: [] },
                      recordedAt: endTime,
                    },
                  };
                } else {
                  expect(op.path).toBe('reservations.finishReservation');
                  expect(
                    finishReservationSchema.parse(op.input).advice.action,
                  ).toBe('FINISH');
                  detail = {
                    ...detail,
                    reservation: { ...detail.reservation, status: 'DONE' },
                  };
                }

                observer.next({
                  result: { data: { data: { reservationId: 'visit' } } },
                });
              }

              observer.complete();
            }),
      ],
    });

    render(
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          <ReservationDetail
            open
            setOpen={vi.fn()}
            reservation={{
              ...reservation,
              status: 'PENDING',
              startTime,
              endTime,
            }}
          />
        </TRPCProvider>
      </QueryClientProvider>,
    );

    const add = await screen.findByRole('button', {
      name: 'Add Medical Record',
    });

    expect(add.hasAttribute('disabled')).toBe(false);
    expect(screen.getByText('Finish').hasAttribute('disabled')).toBe(true);
    fireEvent.click(add);
    await screen.findByText('Mandible');
    const drawer = screen.getByRole('dialog', { name: 'Add Medical Record' });
    expect(screen.getByText('Next').hasAttribute('disabled')).toBe(true);
    fireEvent.mouseDown(screen.getAllByRole('tab', { name: 'Done' })[0]);
    await waitFor(() =>
      expect(detail.recordProgress?.outcomes).toHaveLength(1),
    );
    fireEvent.mouseDown(screen.getAllByRole('tab', { name: 'Done' })[1]);
    fireEvent.mouseDown(screen.getAllByRole('tab', { name: 'Not Done' })[2]);
    await screen.findByText('Draft saved');
    fireEvent.change(screen.getByLabelText('Reason for Mandible'), {
      target: { value: 'Later' },
    });
    expect(detail.recordProgress?.outcomes[2].reason).toBe('');
    fireEvent.blur(screen.getByLabelText('Reason for Mandible'));
    await waitFor(() =>
      expect(detail.recordProgress?.outcomes[2].reason).toBe('Later'),
    );
    fireEvent.click(screen.getByText('Next'));
    const price = await screen.findByLabelText('Filling price');
    expect(drawer.contains(price)).toBe(true);
    expect(
      screen
        .getByRole('tab', { name: 'Treatment Summary' })
        .getAttribute('aria-current'),
    ).toBe('step');
    fireEvent.click(screen.getByRole('button', { name: 'Increase Composite' }));
    fireEvent.change(price, { target: { value: '670.50' } });
    fireEvent.click(screen.getByText('Cancel'));
    expect(writes).toHaveLength(0);
    expect(screen.getByText('Finish').hasAttribute('disabled')).toBe(true);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Resume Medical Record' }),
    );
    await screen.findByDisplayValue('670.50');
    await waitFor(() =>
      expect(
        detail.recordProgress?.summary.find(
          (item) => item.treatmentId === 'filling',
        )?.price,
      ).toBe('670.50'),
    );
    fireEvent.click(screen.getByText('Previous'));
    await screen.findByDisplayValue('Later');
    fireEvent.click(screen.getByText('Next'));
    await screen.findByDisplayValue('670.50');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Edit Medical Record');
    expect(writes[0].outcomes).toMatchObject([
      { area: 'TOOTH', done: true },
      { area: 'MAXILLA', done: true },
      { area: 'MANDIBLE', done: false, reason: 'Later' },
    ]);
    expect(writes[0].summary[0].components).toEqual([{ id: 'c', quantity: 2 }]);
    expect(writes[0].summary[0].price).toBe('670.50');
    fireEvent.click(screen.getByText('Finish'));
    fireEvent.click(await screen.findByText('Just Finish'));
    fireEvent.click(screen.getByRole('button', { name: 'Finish Treatment' }));
    await screen.findByText('Finished');
    expect(screen.getByRole('button', { name: 'Issue bill' })).toBeTruthy();
    expect(screen.queryByText('Edit Medical Record')).toBeNull();
  });

  it('serializes slow saves and resumes the newest fields before and after a fresh query', async () => {
    const client = new QueryClient();
    let release = () => {};

    const slow = new Promise<void>((resolve) => {
      release = resolve;
    });

    const writes: string[] = [];
    let progress: CheckupData['progress'];

    const trpcClient = createTRPCClient<AppRouter>({
      links: [
        () =>
          ({ op }) =>
            observable((observer) => {
              const send = (result: TrpcObserverResult) => {
                observer.next({ result: { data: result } });
                observer.complete();
              };

              if (op.path === 'staffs.getViewerContext') {
                observer.next({ result: { data: { data: ownerViewer } } });
                observer.complete();

                return;
              }

              if (op.path === 'reservations.getMedicalCheckup') {
                send({ data: { ...data, progress } });

                return;
              }

              expect(op.path).toBe('reservations.saveCheckupDraft');
              const input = saveCheckupDraftSchema.parse(op.input);
              writes.push(input.progress.fields.bloodPressureMm);
              void slow.then(() => {
                progress = input.progress;
                send({ data: { reservationId: 'visit' } });
              });
            }),
      ],
    });

    const open = () =>
      render(
        <QueryClientProvider client={client}>
          <TRPCProvider queryClient={client} trpcClient={trpcClient}>
            <ReservationDetail
              reservation={reservation}
              open
              setOpen={vi.fn()}
            />
          </TRPCProvider>
        </QueryClientProvider>,
      );

    const view = open();
    fireEvent.click(await screen.findByText('Add Medical Checkup'));
    const input = screen.getByLabelText('Systolic');

    for (const value of ['12', '123']) {
      fireEvent.change(input, { target: { value } });
      fireEvent.blur(input);
    }

    await screen.findByText('Saving…');
    expect(writes).toEqual(['12']);
    fireEvent.click(screen.getByText('Cancel'));
    fireEvent.click(screen.getByText('Add Medical Checkup'));
    expect(screen.getByLabelText('Systolic').getAttribute('value')).toBe('123');
    release();
    await screen.findByText('Draft saved');
    expect(writes).toEqual(['12', '123']);
    view.unmount();
    client.clear();
    open();
    fireEvent.click(await screen.findByText('Resume Medical Checkup'));
    expect(screen.getByLabelText('Systolic').getAttribute('value')).toBe('123');
  });

  it('issues a treatment bill on the selected finished visit and returns from the cash receipt', async () => {
    vi.stubGlobal('innerWidth', 320);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    Element.prototype.scrollIntoView ??= vi.fn();

    const client = new QueryClient();

    const account = {
      id: 'account',
      name: 'Register',
      icon: 'wallet',
      color: 'blue',
      isActive: true,
    };

    const visit = { ...data.reservation, status: 'DONE' } as const;

    const bill = {
      id: 8,
      reservationId: reservation.id,
      billType: 'TREATMENT_FEE',
      assetId: account.id,
      amount: '500.00',
      createdAt: new Date(),
      items: [],
      canUpdate: true,
    } as const;

    let bills: CheckupData['bills'] = [];
    const issue = vi.fn();
    const pay = vi.fn();

    const trpcClient = createTRPCClient<AppRouter>({
      links: [
        () =>
          ({ op }) =>
            observable((observer) => {
              const respond = <T,>(result: T) => {
                observer.next({ result: { data: { data: result } } });
                observer.complete();
              };

              switch (op.path) {
                case 'staffs.getViewerContext':
                  return respond(ownerViewer);
                case 'reservations.getMedicalCheckup':
                  return respond({ ...data, reservation: visit, bills });
                case 'assets.getAllAssets':
                  return respond({ accounts: [account] });
                case 'billing.treatments':
                  return respond({
                    baseId: 'filling',
                    options: [
                      {
                        id: 'filling',
                        name: 'Tooth filling',
                        duration: 1,
                        startingPrice: 300,
                      },
                      {
                        id: 'cleaning',
                        name: 'Cleaning',
                        duration: 0.5,
                        startingPrice: 100,
                      },
                    ],
                  });
                case 'billing.issue':
                  issue(op.input);
                  bills = [
                    {
                      id: bill.id,
                      amount: 500,
                      status: 'UNPAID',
                      billType: bill.billType,
                    },
                  ];

                  return respond({ id: bill.id });
                case 'billing.getBill':
                  return respond({ ...bill, status: bills[0].status });
                case 'paymentMethods.getAllPaymentMethods':
                  return respond({
                    cash: {
                      id: 'cash',
                      name: 'Cash',
                      kind: 'CASH',
                      cashPresets: [],
                    },
                    bankAccounts: [],
                    availableAccounts: [account],
                  });
                case 'billing.pay':
                  pay(op.input);
                  bills = [{ ...bills[0], status: 'PAID' }];

                  return respond({ id: bill.id });
                default:
                  throw new Error(op.path);
              }
            }),
      ],
    });

    render(
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          <ReservationDetail reservation={reservation} open setOpen={vi.fn()} />
        </TRPCProvider>
      </QueryClientProvider>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Issue bill' }));
    await screen.findAllByText('Register');
    expect(screen.queryByRole('button', { name: 'Change' })).toBeNull();
    expect(
      screen
        .getByLabelText('Clinic account')
        .querySelector('[data-account-icon="wallet"]'),
    ).toBeTruthy();
    expect(
      ((await screen.findByLabelText('Line total (₱)')) as HTMLInputElement)
        .value,
    ).toBe('300.00');
    expect(screen.queryByLabelText('Item name')).toBeNull();
    fireEvent.click(screen.getByText('Add item'));
    expect(screen.getByRole('combobox', { name: 'Category' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Treatment' }));

    const picker = await screen.findByRole('dialog', {
      name: 'Select treatment',
    });

    expect(picker.contains(document.activeElement)).toBe(true);
    fireEvent.click(await screen.findByText('Cleaning'));
    expect(
      screen.queryByRole('dialog', { name: 'Select treatment' }),
    ).toBeNull();
    expect(
      (screen.getAllByLabelText('Line total (₱)')[1] as HTMLInputElement).value,
    ).toBe('100.00');
    fireEvent.change(screen.getAllByLabelText('Quantity')[1], {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Issue bill ·/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Cash' }));
    expect(
      screen
        .getByLabelText('Receiving account')
        .querySelector('[data-account-icon="wallet"]'),
    ).toBeTruthy();
    expect(issue).toHaveBeenCalledWith(
      expect.objectContaining({
        reservationId: 'visit',
        billType: 'TREATMENT_FEE',
        amount: '500.00',
        items: [
          expect.objectContaining({
            treatmentId: 'filling',
            name: 'Tooth filling',
            amount: '300.00',
          }),
          expect.objectContaining({
            treatmentId: 'cleaning',
            name: 'Cleaning',
            amount: '200.00',
          }),
        ],
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Pay ·/ }));
    await screen.findByText('Payment successful');
    expect(pay).toHaveBeenCalledWith(
      expect.objectContaining({ billId: 8, methodId: 'cash' }),
    );
    fireEvent.click(screen.getByText('Back to reservation'));
    await screen.findByText('Fully paid');
    expect(screen.getByRole('button', { name: 'View receipt' })).toBeTruthy();
  });

  it('names the paid booking fee while treatment remains unbilled', () => {
    render(
      <ReservationOverview
        {...props}
        data={{
          ...data,
          reservation: { ...data.reservation, status: 'DONE' },
          bills: [
            { id: 1, amount: 500, billType: 'RESERVATION_FEE', status: 'PAID' },
          ],
        }}
      />,
    );
    expect(screen.getByText('Booking fee paid')).toBeTruthy();
    expect(screen.queryByText('Fully paid')).toBeNull();
    expect(screen.getByText('₱0.00')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Issue treatment bill' }),
    ).toBeTruthy();
  });

  it('hides billing and monetary data completely for doctor visits', () => {
    render(
      <ReservationOverview
        {...props}
        data={{
          ...data,
          billingAccess: null,
          canViewPrices: false,
          bills: [],
        }}
      />,
    );
    expect(screen.queryByText('Payment')).toBeNull();
    expect(screen.queryByText('Balance due')).toBeNull();
    expect(
      screen.queryByRole('button', {
        name: /Issue bill|Set payment|View bill/,
      }),
    ).toBeNull();
    expect(document.body.textContent).not.toContain('₱');
  });

  it('hides monetary data and clinical write actions while viewer context is loading', async () => {
    const client = new QueryClient();

    const trpcClient = createTRPCClient<AppRouter>({
      links: [
        () =>
          ({ op }) =>
            observable((observer) => {
              if (op.path === 'staffs.getViewerContext') return;

              if (op.path === 'reservations.getMedicalCheckup') {
                observer.next({
                  result: {
                    data: {
                      data: {
                        ...data,
                        bills: [
                          {
                            id: 20,
                            amount: 900,
                            status: 'UNPAID',
                            billType: 'TREATMENT_FEE',
                          },
                        ],
                      },
                    },
                  },
                });
                observer.complete();
              }
            }),
      ],
    });

    render(
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          <ReservationDetail reservation={reservation} open setOpen={vi.fn()} />
        </TRPCProvider>
      </QueryClientProvider>,
    );

    await screen.findByRole('heading', { name: 'Test Patient' });
    expect(screen.queryByText('Payment')).toBeNull();
    expect(screen.queryByText('₱900.00')).toBeNull();
    expect(
      screen.queryByRole('button', { name: 'Add Medical Checkup' }),
    ).toBeNull();
    expect(screen.queryByRole('button', { name: 'Finish' })).toBeNull();
  });

  it('keeps doctor medical record draft, save, summary, print and finish free of monetary values', async () => {
    const startTime = new Date('2020-01-01T08:30:00Z');
    const endTime = new Date('2020-01-01T09:00:00Z');

    if (!data.history) throw new Error('Missing fixture');

    const current: NonNullable<CheckupData['current']> = {
      ...data.history,
      id: 'checkup',
      status: 'LATEST',
      reservationId: 'visit',
      patientRefId: 'patient',
      createdAt: startTime,
      updatedAt: endTime,
      record: null,
      recordedAt: null,
      recordedById: null,
      bloodPressureMm: 120,
      bloodPressureHg: 80,
      medicalServices: [
        {
          id: 'tooth',
          name: 'Filling',
          treatmentId: 'filling',
          approved: true,
          status: 'PENDING',
          toothNumber: 18,
          toothConditionId: 'condition',
          note: null,
          unapprovedReason: null,
        },
      ],
      cosmeticServices: [],
    };

    let detail: CheckupData = {
      ...data,
      billingAccess: null,
      canViewPrices: false,
      canEditClinical: true,
      bills: [],
      current,
      reservation: { ...data.reservation, status: 'ENCOUNTER', startTime },
    };

    const drafts: unknown[] = [];
    const writes: SaveMedicalRecordInput[] = [];
    const client = new QueryClient();

    const trpcClient = createTRPCClient<AppRouter>({
      links: [
        () =>
          ({ op }) =>
            observable((observer) => {
              const respond = <T,>(result: T) => {
                observer.next({ result: { data: { data: result } } });
                observer.complete();
              };

              if (op.path === 'staffs.getViewerContext')
                return respond(doctorViewer);

              if (op.path === 'reservations.getMedicalCheckup')
                return respond(detail);

              if (op.path === 'reservations.getRecordOptions')
                return respond({
                  canViewPrices: false,
                  prices: [],
                  components: [{ id: 'c', name: 'Composite' }],
                  medicines: [],
                  defaults: [
                    {
                      id: 'c',
                      quantity: 1,
                      free: null,
                      freeUpTo: null,
                      treatmentId: 'filling',
                    },
                  ],
                });

              if (op.path === 'reservations.saveRecordDraft') {
                const parsed = saveRecordDraftSchema.parse(op.input);
                drafts.push(parsed.progress);
                detail = { ...detail, recordProgress: parsed.progress };

                return respond({ reservationId: 'visit' });
              }

              if (op.path === 'reservations.saveMedicalRecord') {
                const saved = saveMedicalRecordSchema.parse(op.input);
                writes.push(saved);
                detail = {
                  ...detail,
                  recordProgress: undefined,
                  editable: false,
                  current: {
                    ...current,
                    record: {
                      outcomes: saved.outcomes,
                      summary: saved.summary.map((item) => ({
                        treatmentId: item.treatmentId,
                        components: item.components.map((c) => ({
                          ...c,
                          name: 'Composite',
                        })),
                        medicines: [],
                      })),
                    },
                    recordedAt: endTime,
                  },
                };

                return respond({ reservationId: 'visit' });
              }

              expect(op.path).toBe('reservations.finishReservation');
              detail = {
                ...detail,
                reservation: { ...detail.reservation, status: 'DONE' },
              };

              return respond({ reservationId: 'visit' });
            }),
      ],
    });

    render(
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          <ReservationDetail
            open
            setOpen={vi.fn()}
            reservation={{
              ...reservation,
              status: 'ENCOUNTER',
              startTime,
              endTime,
            }}
          />
        </TRPCProvider>
      </QueryClientProvider>,
    );

    const add = await screen.findByRole('button', {
      name: 'Add Medical Record',
    });

    expect(screen.queryByText('Payment')).toBeNull();
    expect(screen.queryByText(/Balance due/i)).toBeNull();
    expect(document.body.textContent).not.toContain('₱');

    fireEvent.click(add);
    await screen.findByText('Filling');
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Done' }));
    await screen.findByText('Draft saved');
    fireEvent.click(screen.getByText('Next'));
    await screen.findByText(/Review supplies and quantities/);
    expect(screen.queryByLabelText('Filling price')).toBeNull();
    expect(screen.queryByText(/Treatment price/i)).toBeNull();
    expect(screen.queryByText(/Free up to|Included in service/i)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Increase Composite' }));
    await waitFor(() =>
      expect(detail.recordProgress?.summary[0]?.components[0]?.quantity).toBe(
        2,
      ),
    );
    expect('price' in (detail.recordProgress?.summary[0] ?? {})).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Edit Medical Record');
    expect(writes).toHaveLength(1);
    expect('price' in writes[0].summary[0]).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Medical Checkup' }));
    await screen.findByText('Medical Record');
    expect(screen.queryByText(/Treatment price/i)).toBeNull();

    fireEvent.click(
      screen.getByRole('button', { name: 'Agreement documents' }),
    );

    const frame = (await screen.findByTitle(
      'Print preview',
    )) as HTMLIFrameElement;

    vi.spyOn(frame.contentWindow as Window, 'print').mockImplementation(
      () => {},
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Print Informed Consent' }),
    );
    expect(frame.contentDocument?.body.textContent).toContain('Tooth 18');
    expect(frame.contentDocument?.body.textContent).not.toMatch(/₱|price/i);

    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    fireEvent.click(await screen.findByText('Just Finish'));
    fireEvent.click(screen.getByRole('button', { name: 'Finish Treatment' }));
    await screen.findByText('Finished');
    expect(screen.queryByText('Payment')).toBeNull();
    expect(drafts.length).toBeGreaterThan(0);
  });

  it('enforces genStaff clinical read-only UI while retaining intake, check-in, allergy alerts and billing', async () => {
    const client = new QueryClient();
    const recordOptionsCalled = vi.fn();

    const trpcClient = createTRPCClient<AppRouter>({
      links: [
        () =>
          ({ op }) =>
            observable((observer) => {
              const respond = <T,>(result: T) => {
                observer.next({ result: { data: { data: result } } });
                observer.complete();
              };

              if (op.path === 'staffs.getViewerContext')
                return respond(genStaffViewer);

              if (op.path === 'reservations.getMedicalCheckup')
                return respond({
                  ...data,
                  editable: false,
                  canEditClinical: false,
                  canViewPrices: true,
                  billingAccess: { canCreate: true, canUpdate: true },
                  bills: [
                    {
                      id: 31,
                      amount: 750,
                      status: 'UNPAID',
                      billType: 'RESERVATION_FEE',
                    },
                  ],
                });

              if (op.path === 'reservations.getRecordOptions') {
                recordOptionsCalled();

                return respond({
                  canViewPrices: true,
                  prices: [],
                  components: [],
                  medicines: [],
                  defaults: [],
                });
              }
            }),
      ],
    });

    render(
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          <ReservationDetail
            resume="checkup"
            reservation={reservation}
            open
            setOpen={vi.fn()}
          />
        </TRPCProvider>
      </QueryClientProvider>,
    );

    await screen.findByRole('heading', { name: 'Test Patient' });
    expect(screen.getByLabelText('Clinical alerts').textContent).toContain(
      'Pollen',
    );
    expect(screen.getByLabelText('Clinical alerts').textContent).toContain(
      'Heart disease',
    );
    expect(
      screen.getByRole('button', { name: 'Edit reservation' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Edit reservation status' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add note' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Oral hygiene intake' }),
    ).toBeTruthy();
    expect(screen.getByText('Payment')).toBeTruthy();
    expect(screen.getAllByText('₱750.00').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Set payment' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Issue treatment bill' }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Medical Checkup$/i }),
    ).not.toBeNull();
    expect(
      screen.queryByRole('button', {
        name: /Add Medical Checkup|Edit Medical Checkup|Resume Medical Checkup|Add Medical Record|Edit Medical Record|Resume Medical Record|Finish/,
      }),
    ).toBeNull();
    expect(recordOptionsCalled).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole('button', { name: 'Oral hygiene intake' }),
    );

    const dialog = await screen.findByRole('dialog', {
      name: 'Oral Hygiene Habits',
    });

    expect(dialog.textContent).toContain('About a year ago');
  });

  it('shows real bill status, patient details and checkup actions for the visit', () => {
    render(
      <ReservationOverview
        {...props}
        data={{
          ...data,
          bills: [
            {
              id: 15,
              amount: 1250.25,
              billType: 'TREATMENT_FEE',
              status: 'UNPAID',
            },
            {
              id: 12,
              amount: 500,
              billType: 'RESERVATION_FEE',
              status: 'PAID',
            },
          ],
        }}
      />,
    );
    expect(screen.getByText('test@example.invalid')).toBeTruthy();
    expect(screen.getByText('Bill #15')).toBeTruthy();
    expect(screen.getByText('Partially paid')).toBeTruthy();
    expect(screen.getAllByText('₱1,250.25')).toHaveLength(2);
    expect(screen.getByText('₱500.00')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Set payment' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Issue bill' })).toBeNull();
    expect(
      screen.getByRole('link', { name: 'Send Reminder' }).getAttribute('href'),
    ).toContain('%2315');
    fireEvent.click(
      screen.getByRole('button', { name: 'Add Medical Checkup' }),
    );
    expect(props.onOpenPanel).toHaveBeenCalledOnce();
    expect(
      screen.getByRole('button', { name: 'Finish' }).hasAttribute('disabled'),
    ).toBe(true);
  });

  it('keeps the appointment note Edit action single-line and spans Email and Address across both info columns', () => {
    render(
      <ReservationOverview
        {...props}
        data={{
          ...data,
          reservation: {
            ...data.reservation,
            note: 'Patient currently in operatory for occlusal composite filling on #37.',
            email: 'sofia.alvarez@patient.apxdenta.demo',
            address: 'Unit 14B, Rockwell Center, Makati City',
          },
        }}
      />,
    );

    const editButton = screen.getByRole('button', { name: 'Edit' });
    expect(editButton.className).toContain('shrink-0');
    expect(editButton.className).toContain('whitespace-nowrap');

    const noteSpan = screen.getByText(
      'Patient currently in operatory for occlusal composite filling on #37.',
    );

    expect(noteSpan.className).toContain('min-w-0');
    expect(noteSpan.className).toContain('flex-1');

    const emailCell = screen
      .getByText('sofia.alvarez@patient.apxdenta.demo')
      .closest('div');

    expect(emailCell?.className).toContain('col-span-2');
    expect(emailCell?.className).toContain('min-w-0');

    const addressCell = screen
      .getByText('Unit 14B, Rockwell Center, Makati City')
      .closest('div');

    expect(addressCell?.className).toContain('col-span-2');
    expect(addressCell?.className).toContain('min-w-0');
  });

  it('keeps the note draft when changing status and submits only on save', async () => {
    Element.prototype.scrollIntoView ??= vi.fn();
    const onUpdate = vi.fn();
    render(<ReservationOverview {...props} data={data} onUpdate={onUpdate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit reservation' }));
    fireEvent.change(screen.getByLabelText('Appointment note'), {
      target: { value: 'Follow up' },
    });
    const status = screen.getByRole('combobox', { name: 'Status' });
    expect(status.textContent).toBe('Doing Treatment');
    fireEvent.keyDown(status, { key: 'Enter' });
    const options = await screen.findAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      'Registered',
      'Doing Treatment',
      'Cancelled',
    ]);
    fireEvent.keyDown(options[0], { key: 'Enter' });
    expect(status.textContent).toBe('Registered');
    expect(onUpdate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(onUpdate).toHaveBeenCalledWith(
      {
        previousStatus: 'ENCOUNTER',
        previousNote: null,
        status: 'PENDING',
        note: 'Follow up',
      },
      expect.any(Function),
    );
  });

  it('lets staff back out of cancellation without updating the reservation', async () => {
    Element.prototype.scrollIntoView ??= vi.fn();
    const onUpdate = vi.fn();
    render(<ReservationOverview {...props} data={data} onUpdate={onUpdate} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Edit reservation status' }),
    );
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Status' }), {
      key: 'Enter',
    });
    fireEvent.keyDown(
      await screen.findByRole('option', { name: 'Cancelled' }),
      { key: 'Enter' },
    );
    expect(
      screen.getByRole('button', { name: 'Cancel reservation' }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Keep reservation' }));
    expect(
      screen.queryByRole('button', { name: 'Cancel reservation' }),
    ).toBeNull();
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it('keeps a closed appointment read-only without inventing a bill', () => {
    render(
      <ReservationOverview
        {...props}
        data={{
          ...data,
          editable: false,
          reservation: { ...data.reservation, status: 'DONE' },
        }}
      />,
    );
    expect(screen.getByText('No bill issued')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Edit reservation' }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: 'Add Medical Checkup' }),
    ).toBeNull();
  });
});

describe('medical checkup drawer', () => {
  it('saves incomplete readings on blur and choices immediately without blocking edits', () => {
    const onSaveDraft = vi.fn();
    const onSave = vi.fn();

    const { unmount } = render(
      <MedicalCheckup
        data={data}
        reservationId="visit"
        busy={false}
        onSaveDraft={onSaveDraft}
        draftStatus="pending"
        onSave={onSave}
        onCancel={vi.fn()}
      />,
    );

    const reading = screen.getByLabelText('Systolic');
    fireEvent.change(reading, { target: { value: '12' } });
    expect(onSaveDraft).not.toHaveBeenCalled();
    fireEvent.blur(reading);
    expect(onSaveDraft).toHaveBeenCalledTimes(1);
    expect(onSaveDraft.mock.calls[0][0]).toMatchObject({
      reservationId: 'visit',
      expectedUpdatedAt: null,
      progress: {
        page: 0,
        fields: { bloodPressureMm: '12', bloodPressureHg: '' },
      },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Heart disease' }));
    expect(
      onSaveDraft.mock.lastCall?.[0].progress.fields.particularSickness,
    ).toEqual([]);
    const other = screen.getByLabelText('Other allergies');
    fireEvent.change(other, { target: { value: 'Dust' } });
    fireEvent.blur(other);
    expect(onSaveDraft.mock.lastCall?.[0].progress.fields.allergies).toEqual([
      'Pollen',
      'Dust',
    ]);
    fireEvent.change(reading, { target: { value: '123' } });
    unmount();
    expect(onSaveDraft.mock.lastCall?.[0].progress.fields.bloodPressureMm).toBe(
      '123',
    );
    expect(onSaveDraft.mock.calls[0][0].progress.fields.bloodPressureMm).toBe(
      '12',
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it('resumes the saved page, saves radio changes immediately and retries the latest text', () => {
    const onSaveDraft = vi.fn();

    const progress = {
      page: 3,
      fields: { ...initialDraft(data), othersNotListed: 'Review' },
    };

    render(
      <MedicalCheckup
        data={{ ...data, progress }}
        reservationId="visit"
        busy={false}
        onSaveDraft={onSaveDraft}
        draftStatus="error"
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    const text = screen.getByPlaceholderText('Other findings (optional)');
    expect(text.textContent).toBe('Review');
    expect(onSaveDraft).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('radio', { name: 'Cross bite' }));
    expect(onSaveDraft.mock.lastCall?.[0].progress).toMatchObject({
      page: 3,
      fields: { occlusi: 'CROSS' },
    });
    fireEvent.change(text, { target: { value: 'Recheck' } });
    expect(onSaveDraft).toHaveBeenCalledTimes(1);
    fireEvent.blur(text);
    fireEvent.click(screen.getByText('Retry'));
    expect(onSaveDraft).toHaveBeenCalledTimes(3);
    expect(onSaveDraft.mock.lastCall?.[0].progress.fields.othersNotListed).toBe(
      'Recheck',
    );
    fireEvent.click(screen.getByText('Previous'));
    expect(onSaveDraft.mock.lastCall?.[0].progress.page).toBe(2);
  });

  it('keeps partial tooth edits separate from the plan and restores them on reopen', async () => {
    const onSaveDraft = vi.fn();

    const props = {
      reservationId: 'visit',
      busy: false,
      onSaveDraft,
      onSave: vi.fn(),
      onCancel: vi.fn(),
    };

    const progress = { page: 1, fields: initialDraft(data) };

    const view = render(
      <MedicalCheckup {...props} data={{ ...data, progress }} />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Tooth 11,/ }));
    const note = await screen.findByLabelText('Tooth note');
    fireEvent.change(note, { target: { value: 'Check surface' } });
    expect(onSaveDraft).not.toHaveBeenCalled();
    fireEvent.blur(note);
    const saved = onSaveDraft.mock.lastCall?.[0].progress;
    expect(saved.fields.toothEdits).toMatchObject([
      { toothNumber: 11, note: 'Check surface' },
    ]);
    expect(saved.fields.medicalServices).toEqual(
      progress.fields.medicalServices,
    );
    view.unmount();
    render(<MedicalCheckup {...props} data={{ ...data, progress: saved }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tooth 11' }));
    expect((await screen.findByLabelText('Tooth note')).textContent).toBe(
      'Check surface',
    );
    fireEvent.click(screen.getByText('Discard edit'));
    expect(onSaveDraft.mock.lastCall?.[0].progress.fields.toothEdits).toEqual(
      [],
    );
  });

  it('persists incomplete cosmetic rows, checkbox changes and notes on blur', () => {
    const onSaveDraft = vi.fn();
    const progress = { page: 2, fields: initialDraft(data) };
    render(
      <MedicalCheckup
        data={{
          ...data,
          progress,
          treatments: [{ ...data.treatments[0], category: 'COSMETIC_SERVICE' }],
        }}
        reservationId="visit"
        busy={false}
        onSaveDraft={onSaveDraft}
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByText('Add Cosmetic Treatment'));
    fireEvent.click(screen.getByRole('checkbox', { name: /Maxilla/ }));
    const input = screen.getByLabelText('Cosmetic condition');
    fireEvent.change(input, { target: { value: 'Review' } });
    expect(onSaveDraft).toHaveBeenCalledTimes(2);
    fireEvent.blur(input);
    expect(
      onSaveDraft.mock.lastCall?.[0].progress.fields.cosmeticServices,
    ).toMatchObject([{ maxilla: true, treatmentId: '', condition: 'Review' }]);
  });

  it('opens hygiene answers in a separate dialog and preserves entered readings on close', async () => {
    render(
      <MedicalCheckup
        data={data}
        reservationId="visit"
        busy={false}
        onSave={vi.fn()}
        onSaveDraft={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText('Systolic'), {
      target: { value: '118' },
    });
    expect(screen.queryByText('Last dental visit')).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: 'View Oral Hygiene Habits' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Oral Hygiene Habits' });
    expect(dialog.textContent).toContain('About a year ago');
    expect(dialog.textContent).toContain('MouthwashNo');
    expect(dialog.textContent).toContain('Dental flossYes');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Last dental visit')).toBeNull();
    expect(screen.getByLabelText('Systolic').getAttribute('value')).toBe('118');
  });

  it('prefills history without assuming a current reading or saving on cancel', async () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();
    render(
      <MedicalCheckup
        data={data}
        reservationId="visit"
        busy={false}
        onSave={onSave}
        onSaveDraft={vi.fn()}
        onCancel={onCancel}
      />,
    );
    expect(
      screen
        .getByRole('checkbox', { name: 'Pollen' })
        .getAttribute('aria-checked'),
    ).toBe('true');
    expect(
      screen
        .getByRole('checkbox', { name: 'Heart disease' })
        .getAttribute('aria-checked'),
    ).toBe('true');
    expect(screen.getByLabelText('Systolic').getAttribute('value')).toBe('');
    fireEvent.click(screen.getByText('Next'));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'blood pressure',
    );
    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('requires fresh decisions for prior pending teeth and saves only after documents', async () => {
    const onSave = vi.fn();
    const onSaveDraft = vi.fn();
    render(
      <MedicalCheckup
        data={data}
        reservationId="visit"
        busy={false}
        onSave={onSave}
        onSaveDraft={onSaveDraft}
        onCancel={vi.fn()}
      />,
    );
    const next = () => fireEvent.click(screen.getByText('Next'));
    fireEvent.change(screen.getByLabelText('Systolic'), {
      target: { value: '130' },
    });
    fireEvent.change(screen.getByLabelText('Diastolic'), {
      target: { value: '80' },
    });
    next();
    await screen.findByRole('button', { name: /Tooth 18, .*recommended/ });
    next();
    await screen.findByText('Cosmetic service');
    next();
    await screen.findByText('Occlusion');
    next();
    await screen.findByText('Not now');
    next();
    expect((await screen.findByRole('alert')).textContent).toContain(
      'each treatment',
    );
    fireEvent.click(screen.getByText('Not now'));

    const service = () =>
      onSaveDraft.mock.lastCall?.[0].progress.fields.medicalServices[0];

    expect(service().approved).toBe(false);
    const reason = screen.getByLabelText('Other reason');
    fireEvent.change(reason, { target: { value: 'Later' } });
    expect(service().unapprovedReason).toBe('');
    fireEvent.blur(reason);
    expect(service().unapprovedReason).toBe('Later');
    next();
    await screen.findByText('Agreement documents');
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Previous'));
    fireEvent.click(await screen.findByText('Approve'));
    next();
    fireEvent.click(await screen.findByText('Done'));
    await vi.waitFor(() => expect(onSave).toHaveBeenCalledOnce());
    expect(onSave.mock.calls[0][0].medicalServices).toEqual([
      {
        toothNumber: 18,
        toothConditionId: 'condition',
        treatmentId: 'filling',
        note: 'Review',
        approved: true,
        unapprovedReason: '',
      },
    ]);
  });

  it('prints only matching decisions and treats note content as plain text', () => {
    const draft = initialDraft(data);
    const plan = draft.medicalServices[0];
    draft.medicalServices = [
      { ...plan, approved: true, note: '<b>Review</b>' },
      {
        ...plan,
        toothNumber: 34,
        approved: false,
        unapprovedReason: 'Not enough time',
      },
    ];
    render(
      <AgreementDocuments
        reservationId="abcd1234-extra"
        data={data}
        draft={draft}
      />,
    );
    const frame = screen.getByTitle('Print preview') as HTMLIFrameElement;

    const print = vi
      .spyOn(frame.contentWindow as Window, 'print')
      .mockImplementation(() => {});

    fireEvent.click(
      screen.getByRole('button', { name: 'Print Informed Consent' }),
    );
    const body = frame.contentDocument?.body;
    expect(body?.textContent).toContain('Tooth 18');
    expect(body?.textContent).toContain('<b>Review</b>');
    expect(body?.textContent).not.toContain('Tooth 34');
    fireEvent.click(
      screen.getByRole('button', { name: 'Print Informed Refusal' }),
    );
    expect(body?.textContent).toContain('Tooth 34');
    expect(body?.textContent).toContain('Not enough time');
    expect(body?.textContent).toContain('#ABCD1234');
    expect(body?.textContent).toContain('I decline');
    expect(body?.textContent).not.toContain('I approve');
    expect(body?.textContent).not.toContain('Tooth 18');
    expect(print).toHaveBeenCalledTimes(2);
  });
});
