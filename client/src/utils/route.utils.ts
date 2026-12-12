export const parseId = (value: string | string[] | undefined): number | null => {
    if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) return null;

    return id;
};
