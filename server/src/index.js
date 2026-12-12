import dotenv from 'dotenv';

dotenv.config({
    path: new URL('../.env', import.meta.url)
});

const { app } = await import('./app.js');

const port = Number(process.env.PORT) || 3000;

app.listen(port, '0.0.0.0', () => console.log(`Сервер запущен на порту ${port}`));
