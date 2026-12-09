import bcrypt from 'bcrypt';
import { usersRepository } from '../repositories/users.repository.js';
import { transaction } from '../repositories/database.repository.js';
import { user } from '../utils/format.js';
import { fail } from '../utils/http.js';

export const profile = async id => user(await usersRepository.byId(id), true);

export const update = (id, data) =>
    transaction(async connection => {
        const row = await usersRepository.byId(id, connection, true);

        if (row.is_guest) fail(403, 'GUEST_ACCESS_DENIED', 'Необходима регистрация');

        if (data.phone && data.phone !== row.phone) {
            if (!data.currentPassword || !(await bcrypt.compare(data.currentPassword, row.password_hash))) fail(403, 'INCORRECT_PASSWORD', 'Для изменения телефона укажите текущий пароль');

            const existing = await usersRepository.byPhone(data.phone, connection);

            if (existing && existing.id !== id) fail(409, 'PHONE_ALREADY_EXISTS', 'Телефон уже используется');
        }

        await usersRepository.updateProfile(
            id,
            data.fullName ?? row.full_name,
            data.phone ?? row.phone,
            connection
        );

        return user(await usersRepository.byId(id, connection), true);
    });

export const usersService = {
    profile,
    update
};
