export const validateName = (fullName: string): string => {
    if (fullName.trim().split(/\s+/).length < 2)
        return 'Укажите фамилию и имя, отчество — при наличии';
    if (fullName.trim().length > 120) return 'Не более 120 символов';
    if (!/^[а-яёa-z\s'-]+$/i.test(fullName)) return 'Используйте буквы, пробел, дефис или апостроф';

    return '';
};

export const normalizePhone = (phone: string): string => {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('8')) return '+7' + digits.slice(1);

    return '+' + digits;
};

export const validatePhone = (phone: string): string => {
    if (!/^\+7\d{10}$/.test(normalizePhone(phone))) return 'Введите номер: +7 и 10 цифр';

    return '';
};

export const getErrorMessage = (error: unknown): string =>
    error instanceof Error ? error.message : 'Не удалось выполнить действие. Попробуйте снова.';
