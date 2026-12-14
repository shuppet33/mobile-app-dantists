import type { TextInputProps } from 'react-native';

import { Typography } from '$components/text/typography.view';
import { COLORS } from '$constants/colors.constants';

import { FieldContainer, Input } from './field.styles';

type FieldProps = {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    error?: string;
    keyboardType?: TextInputProps['keyboardType'];
    autoComplete?: TextInputProps['autoComplete'];
    isMultiline?: boolean;
    secureTextEntry?: boolean;
    autoCapitalize?: TextInputProps['autoCapitalize'];
};

export const Field = ({ label, error, isMultiline = false, ...input }: FieldProps) => (
    <FieldContainer>
        <Typography>{label}</Typography>
        <Input
            {...input}
            accessibilityLabel={label}
            placeholderTextColor={COLORS.muted}
            $isMultiline={isMultiline}
            $hasError={!!error}
            multiline={isMultiline}
        />
        {!!error && <Typography variant="error">{error}</Typography>}
    </FieldContainer>
);
