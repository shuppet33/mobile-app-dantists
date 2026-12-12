export type Specialization = {
    id: number;
    name: string;
};

export type Doctor = {
    id: number;
    fullName: string;
    description: string | null;
    careerStartYear: number;
    experienceYears: number;
    photoUrl: string | null;
    officeNumber: string;
    specialization: Specialization;
};

export type Service = {
    id: number;
    name: string;
    description: string | null;
    price: number;
    durationMinutes: number;
};

export type DoctorService = Service & {
    doctorServiceId: number;
};

export type DoctorAvailability = {
    date: string;
    available: boolean;
    availableSlotsCount: number;
};

export type DoctorFilters = {
    search?: string;
    specializationId?: number;
    serviceId?: number;
};

export type Slot = {
    id: number;
    doctorId: number;
    startAt: string;
    endAt: string;
    available: boolean;
};

export type Profile = { fullName: string; phone: string };

export type Appointment = {
    id: string;
    doctorId: string;
    date: string;
    time: string;
    serviceId: string;
    comment: string;
    status: 'booked' | 'cancelled';
};

export type CreateAppointmentData = {
    doctorId: string;
    date: string;
    time: string;
    serviceId: string;
    comment: string;
    fullName: string;
    phone: string;
    hasConsent: boolean;
};

export type DemoState = { profile: Profile | null; appointments: Appointment[] };
