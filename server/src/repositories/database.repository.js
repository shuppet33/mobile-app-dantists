import { database } from '../config/database.js';

export async function rows(query, parameters = [], connection = database) {
    const [result] = await connection.execute(query, parameters);

    return result;
}

export async function transaction(work) {
    const connection = await database.getConnection();

    try {
        await connection.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');

        await connection.beginTransaction();

        const result = await work(connection);

        await connection.commit();

        return result;
    } catch (error) {
        await connection.rollback();

        throw error;
    } finally {
        connection.release();
    }
}

export const health = () =>
    rows(`
        SELECT
            1
    `);
