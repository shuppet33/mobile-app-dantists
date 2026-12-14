import { router } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import { initializeAuthAtom, isAuthInitializingAtom, sessionAtom } from '$store/auth.store';
import {
    isProfileLoadingAtom,
    loadProfileAtom,
    profileAtom,
    profileErrorAtom,
} from '$store/profile.store';

import { PasswordForm } from './password-form.view';
import { ProfileForm } from './profile-form.view';
import { useAccountActions } from './use-account-actions.hook';

export const ProfileScreen = () => {
    const profile = useAtomValue(profileAtom);
    const session = useAtomValue(sessionAtom);
    const isInitializing = useAtomValue(isAuthInitializingAtom);
    const isLoading = useAtomValue(isProfileLoadingAtom);
    const error = useAtomValue(profileErrorAtom);
    const loadProfile = useSetAtom(loadProfileAtom);
    const initializeAuth = useSetAtom(initializeAuthAtom);
    const account = useAccountActions();
    const handleRetry = () => {
        if (!session) {
            void initializeAuth();

            return;
        }
        void loadProfile(true);
    };
    const handleRegister = () => router.push({ pathname: '/auth', params: { mode: 'register' } });

    if (isLoading || isInitializing)
        return (
            <Screen title="Ваш профиль" hasBack>
                <Feedback isLoading />
            </Screen>
        );
    if (error || !profile)
        return (
            <Screen title="Ваш профиль" hasBack>
                <Feedback message={error || 'Не удалось загрузить профиль'} onRetry={handleRetry} />
            </Screen>
        );

    return (
        <Screen title="Ваш профиль" hasBack>
            <Card isAccent>
                <Typography variant="heading">
                    {profile.isGuest ? 'Гостевой аккаунт' : 'Ваш аккаунт'}
                </Typography>
                <Typography variant="muted">Ваши записи хранятся в клинике.</Typography>
            </Card>
            {profile.isGuest ? (
                <>
                    <Typography>{profile.fullName ?? 'Имя пока не указано'}</Typography>
                    <Typography>{profile.phone ?? 'Телефон пока не указан'}</Typography>
                    <Typography variant="muted">
                        Данные пациента можно указать при записи на приём.
                    </Typography>
                    <Button title="Зарегистрироваться" onPress={handleRegister} />
                    <Button
                        title="Войти в существующий аккаунт"
                        isSecondary
                        onPress={() => router.push('/auth')}
                    />
                </>
            ) : (
                <>
                    <ProfileForm key={profile.id} profile={profile} />
                    <PasswordForm key={'password-' + profile.id} />
                    {!!account.error && <Typography variant="error">{account.error}</Typography>}
                    <Button
                        title={account.isBusy ? 'Выходим…' : 'Выйти из аккаунта'}
                        isDisabled={account.isBusy}
                        isSecondary
                        onPress={() => void account.handleLogout()}
                    />
                </>
            )}
            <Button title="Мои записи" isSecondary onPress={() => router.push('/appointments')} />
        </Screen>
    );
};
