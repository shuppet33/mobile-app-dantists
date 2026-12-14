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

export type User = {
    id: number;
    fullName: string | null;
    phone: string | null;
    isGuest: boolean;
};

export type Profile = User & {
    createdAt: string;
};

export type ProfileInput = {
    fullName: string;
    phone: string;
    currentPassword?: string;
};

export type Appointment = {
    id: number;
    status: 'booked' | 'completed' | 'cancelled';
    patientName: string;
    patientPhone: string;
    comment: string | null;
    priceAtBooking: number;
    doctor: {
        id: number;
        fullName: string;
        specialization: string;
        photoUrl: string | null;
        officeNumber: string;
    };
    service: {
        id: number;
        doctorServiceId: number;
        name: string;
        durationMinutes: number;
    };
    slot: {
        id: number;
        startAt: string;
        endAt: string;
    };
    createdAt: string;
    cancelledAt: string | null;
};

export type CreateAppointmentData = {
    doctorServiceId: number;
    slotId: number;
    patientName: string;
    patientPhone: string;
    comment?: string;
    consent: true;
};

export type Session = {
    token: string;
    expiresAt: string;
};

export type SessionInfo = {
    expiresAt: string;
    user: User;
};

export type AuthResponse = Session & {
    user: User;
};

export type Credentials = {
    phone: string;
    password: string;
};

export type Registration = Credentials & {
    fullName: string;
};

export type AuthInput = {
    mode: 'login' | 'register';
    fullName: string;
    phone: string;
    password: string;
};

export type PasswordInput = {
    currentPassword: string;
    newPassword: string;
};
