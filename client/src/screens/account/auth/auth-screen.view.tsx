import { router, useLocalSearchParams } from 'expo-router';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';

import { useAuthForm } from './use-auth-form.hook';

export const AuthScreen = () => {
    const params = useLocalSearchParams<{ mode?: string }>();
    const form = useAuthForm(params.mode === 'register' ? 'register' : 'login');
    const title = form.isRegistration ? 'Регистрация' : 'Вход в аккаунт';
    const handleContinue = () => router.replace('/home');

    return (
        <Screen title={title} hasBack>
            <Card isAccent>
                <Typography variant="heading">Ваши записи всегда рядом</Typography>
                <Typography variant="muted">
                    Войдите в аккаунт, чтобы просматривать записи с разных устройств. При
                    регистрации записи гостя сохранятся.
                </Typography>
            </Card>
            {form.isRegistration && (
                <Field
                    label="Фамилия, имя, отчество"
                    value={form.fullName}
                    onChangeText={form.setFullName}
                    autoComplete="name"
                />
            )}
            <Field
                label="Номер телефона"
                value={form.phone}
                onChangeText={form.setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
            />
            <Field
                label="Пароль"
                value={form.password}
                onChangeText={form.setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete={form.isRegistration ? 'new-password' : 'current-password'}
            />
            {!!form.error && <Typography variant="error">{form.error}</Typography>}
            <Button
                title={form.isSaving ? 'Подождите…' : title}
                isDisabled={form.isDisabled}
                onPress={() => void form.handleSubmit()}
            />
            <Button
                title={form.isRegistration ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}
                isSecondary
                isDisabled={form.isSaving}
                onPress={form.handleChangeMode}
            />
            <Button title="Продолжить как гость" isSecondary onPress={handleContinue} />
        </Screen>
    );
};
