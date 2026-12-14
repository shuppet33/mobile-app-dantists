import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Typography } from '$components/text/typography.view';
import type { Profile } from '$services/clinic.types';

import { useProfileForm } from './use-profile-form.hook';

type ProfileFormProps = { profile: Profile };

export const ProfileForm = ({ profile }: ProfileFormProps) => {
    const form = useProfileForm(profile);

    return (
        <>
            <Field
                label="Фамилия, имя, отчество"
                value={form.fullName}
                onChangeText={form.setFullName}
                autoComplete="name"
            />
            <Field
                label="Номер телефона"
                value={form.phone}
                onChangeText={form.setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
            />
            {form.isPhoneChanged && (
                <Field
                    label="Текущий пароль для изменения телефона"
                    value={form.currentPassword}
                    onChangeText={form.setCurrentPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="current-password"
                />
            )}
            {!!form.error && <Typography variant="error">{form.error}</Typography>}
            {!!form.message && <Typography variant="success">{form.message}</Typography>}
            <Button
                title={form.isSaving ? 'Сохраняем…' : 'Сохранить изменения'}
                isDisabled={form.isSaving}
                onPress={() => void form.handleSave()}
            />
        </>
    );
};
