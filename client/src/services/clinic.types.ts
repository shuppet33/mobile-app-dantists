export type Doctor = {
    id: string;
    fullName: string;
    specialization: string;
    category: string;
    experience: number;
    description: string;
    image: null;
    roomNumber: string;
    serviceIds: string[];
};

export type Service = { id: string; name: string; description: string };

export type Slot = { time: string; isAvailable: boolean };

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
