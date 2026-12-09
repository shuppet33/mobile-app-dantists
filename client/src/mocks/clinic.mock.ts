import type { Doctor, Service } from '$services/clinic.types';

export const SERVICES: Service[] = [
    { id: 'exam', name: 'Осмотр', description: 'Консультация и диагностика' },
    { id: 'treatment', name: 'Лечение', description: 'Здоровье ваших зубов' },
    { id: 'cleaning', name: 'Чистка', description: 'Профессиональная гигиена' },
    { id: 'extraction', name: 'Удаление', description: 'Бережная хирургия' },
    { id: 'braces', name: 'Исправление прикуса', description: 'Ортодонтическое лечение' },
    { id: 'prosthetics', name: 'Протезирование', description: 'Восстановление улыбки' },
];

const SPECIALTIES = [
    'Стоматолог-терапевт',
    'Стоматолог-хирург',
    'Стоматолог-ортодонт',
    'Стоматолог-ортопед',
];

const CATEGORIES = ['Терапевты', 'Хирурги', 'Ортодонты', 'Ортопеды'];

const SERVICE_IDS = [
    ['exam', 'treatment', 'cleaning'],
    ['exam', 'extraction'],
    ['exam', 'braces'],
    ['exam', 'prosthetics'],
];

const DESCRIPTIONS = [
    'Диагностика, лечение кариеса и профилактика заболеваний зубов. Объясняет каждый этап лечения и помогает чувствовать себя спокойно.',
    'Бережная хирургическая помощь. Составляет понятный план лечения и подробно рассказывает о восстановлении.',
    'Помогает исправить прикус. Подбирает индивидуальный план ортодонтического лечения для гармоничной улыбки.',
    'Восстанавливает зубы и комфортное жевание. Подбирает современные решения для красивой и здоровой улыбки.',
];

const NAMES = [
    'Анна Мирославовна Ладожская',
    'Игорь Аркадьевич Светлов',
    'Мария Денисовна Ясногорская',
    'Алексей Романович Берестов',
    'Елена Борисовна Лесницкая',
    'Павел Ильич Зоринский',
    'Ольга Сергеевна Луговская',
    'Дмитрий Олегович Тихолесов',
];

export const DOCTORS: Doctor[] = NAMES.map((fullName, index) => ({
    id: String(index + 1),
    fullName,
    specialization: SPECIALTIES[index % 4],
    category: CATEGORIES[index % 4],
    experience: [8, 12, 6, 14, 9, 11, 7, 16][index],
    description: DESCRIPTIONS[index % 4],
    image: null,
    roomNumber: String(12 + index),
    serviceIds: SERVICE_IDS[index % 4],
}));

export const CLINIC_ADDRESS = 'Демо-клиника «Улыбка», ул. Зубной феи, 10';
