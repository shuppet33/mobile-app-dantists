import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Typography } from '$components/text/typography.view';

import { usePasswordForm } from './use-password-form.hook';

export const PasswordForm = () => {
    const form = usePasswordForm();

    return (
        <Card>
            <Typography variant="heading">Изменение пароля</Typography>
            <Field
                label="Текущий пароль"
                value={form.currentPassword}
                onChangeText={form.setCurrentPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
            />
            <Field
                label="Новый пароль"
                value={form.newPassword}
                onChangeText={form.setNewPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
            />
            {!!form.error && <Typography variant="error">{form.error}</Typography>}
            {!!form.message && <Typography variant="success">{form.message}</Typography>}
            <Button
                title={form.isSaving ? 'Сохраняем…' : 'Изменить пароль'}
                isDisabled={form.isSaving}
                onPress={() => void form.handleSave()}
            />
        </Card>
    );
};
