import { atom } from 'jotai';

import type { Doctor, Service } from '$services/clinic.types';
import { getClinicAddress, getDoctors, getServices } from '$services/doctors.service';
import { getErrorMessage } from '$utils/validation.utils';

export const doctorsAtom = atom<Doctor[]>([]);

export const servicesAtom = atom<Service[]>([]);

export const clinicAddressAtom = atom('');

export const isClinicLoadingAtom = atom(true);

export const clinicErrorAtom = atom('');

const clinicRequestAtom = atom<Promise<void> | null>(null);

export const loadClinicAtom = atom(null, (get, set) => {
    const pendingRequest = get(clinicRequestAtom);

    if (pendingRequest) return pendingRequest;

    set(isClinicLoadingAtom, true);
    set(clinicErrorAtom, '');

    const request = (async () => {
        try {
            const [doctors, services, address] = await Promise.all([
                getDoctors(),
                getServices(),
                getClinicAddress(),
            ]);

            set(doctorsAtom, doctors);
            set(servicesAtom, services);
            set(clinicAddressAtom, address);
        } catch (error) {
            set(clinicErrorAtom, getErrorMessage(error));
        } finally {
            set(isClinicLoadingAtom, false);
            set(clinicRequestAtom, null);
        }
    })();

    set(clinicRequestAtom, request);

    return request;
});
