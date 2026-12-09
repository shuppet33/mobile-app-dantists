import { useState } from 'react';
import { router } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import {
    isProfileLoadingAtom,
    loadProfileAtom,
    profileAtom,
    profileErrorAtom,
    updateProfileAtom,
} from '$store/profile.store';
import { getErrorMessage, validateName, validatePhone } from '$utils/validation.utils';

export const ProfileScreen = () => {
    const profile = useAtomValue(profileAtom);
    const isLoading = useAtomValue(isProfileLoadingAtom);
    const error = useAtomValue(profileErrorAtom);
    const loadProfile = useSetAtom(loadProfileAtom);
    const updateProfile = useSetAtom(updateProfileAtom);
    const [nameInput, setFullName] = useState<string | null>(null);
    const [phoneInput, setPhone] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [message, setMessage] = useState('');
    const [saveError, setSaveError] = useState('');

    const fullName = nameInput ?? profile?.fullName ?? '';
    const phone = phoneInput ?? profile?.phone ?? '+7';

    const handleSave = async () => {
        if (isSaving) return;
        setHasSubmitted(true);
        setMessage('');
        setSaveError('');
        if (validateName(fullName) || validatePhone(phone)) return;
        setIsSaving(true);

        try {
            await updateProfile({ fullName, phone });
            setMessage('Контактные данные сохранены');
        } catch (cause) {
            setSaveError(getErrorMessage(cause));
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading)
        return (
            <Screen title="Ваш профиль" hasBack>
                <Feedback isLoading />
            </Screen>
        );
    if (error)
        return (
            <Screen title="Ваш профиль" hasBack>
                <Feedback message={error} onRetry={() => void loadProfile()} />
            </Screen>
        );

    return (
        <Screen title="Ваш профиль" hasBack>
            {!profile ? (
                <Card isAccent>
                    <Typography variant="heading">Здесь можно без регистрации</Typography>
                    <Typography>
                        Смотрите врачей и записывайтесь на приём. Гостевой профиль появится
                        автоматически после первой записи.
                    </Typography>
                    <Button title="Войти в аккаунт" onPress={() => router.push('/auth')} />
                </Card>
            ) : (
                <>
                    <Card isAccent>
                        <Typography variant="heading">Гостевой аккаунт</Typography>
                        <Typography variant="muted">
                            Ваши записи хранятся на этом устройстве.
                        </Typography>
                    </Card>
                    <Field
                        label="Фамилия, имя, отчество"
                        value={fullName}
                        onChangeText={setFullName}
                        autoComplete="name"
                        error={hasSubmitted ? validateName(fullName) : ''}
                    />
                    <Field
                        label="Номер телефона"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        autoComplete="tel"
                        error={hasSubmitted ? validatePhone(phone) : ''}
                    />
                    {!!saveError && <Typography variant="error">{saveError}</Typography>}
                    {!!message && <Typography variant="success">{message}</Typography>}
                    <Button
                        title={isSaving ? 'Сохраняем…' : 'Сохранить изменения'}
                        isDisabled={isSaving}
                        onPress={() => void handleSave()}
                    />
                    <Button
                        title="Подключить аккаунт"
                        isSecondary
                        onPress={() => router.push('/auth')}
                    />
                </>
            )}
        </Screen>
    );
};
