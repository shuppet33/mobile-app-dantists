import { useState } from 'react';
import { router } from 'expo-router';
import { useAtomValue } from 'jotai';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Dialog } from '$components/feedback/dialog.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import { profileAtom } from '$store/profile.store';
import { validatePhone } from '$utils/validation.utils';

export const AuthScreen = () => {
    const profile = useAtomValue(profileAtom);
    const [phone, setPhone] = useState(profile?.phone ?? '+7');
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isNoticeVisible, setIsNoticeVisible] = useState(false);

    const handleUnavailable = () => {
        setIsNoticeVisible(true);
    };

    const handleGetCode = () => {
        setHasSubmitted(true);
        if (validatePhone(phone)) return;
        handleUnavailable();
    };

    const handleContinue = () => (router.canGoBack() ? router.back() : router.replace('/home'));

    return (
        <Screen title="Вход в аккаунт" hasBack>
            <Card isAccent>
                <Typography variant="heading">Ваши записи всегда рядом</Typography>
                <Typography variant="muted">
                    Подключите аккаунт, чтобы просматривать записи с разных устройств.
                </Typography>
            </Card>
            <Field
                label="Номер телефона"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                error={hasSubmitted ? validatePhone(phone) : ''}
            />
            <Button title="Получить код" onPress={handleGetCode} />
            <Typography variant="muted">или</Typography>
            <Button title="Войти через VK ID" isSecondary onPress={handleUnavailable} />
            <Button title="Войти через Google" isSecondary onPress={handleUnavailable} />
            <Button title="Войти через Яндекс ID" isSecondary onPress={handleUnavailable} />
            <Button title="Продолжить без входа" isSecondary onPress={handleContinue} />
            <Dialog
                title="Скоро появится"
                message="Вход в аккаунт будет доступен после подключения серверной части. Ваши записи остаются на этом устройстве."
                isVisible={isNoticeVisible}
                onClose={() => setIsNoticeVisible(false)}
            />
        </Screen>
    );
};
