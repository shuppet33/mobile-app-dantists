import { css, styled } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

type InputProps = {
    $isMultiline: boolean;
    $hasError: boolean;
};

export const FieldContainer = styled.View`
    gap: 8px;
`;

export const Input = styled.TextInput<InputProps>`
    min-height: ${({ $isMultiline }) => ($isMultiline ? 100 : 56)}px;
    border-width: 1px;
    border-color: ${({ $hasError }) => ($hasError ? COLORS.error : COLORS.border)};
    border-radius: 12px;
    background-color: ${COLORS.surface};
    padding: 14px 16px;
    font-size: 17px;
    color: ${COLORS.text};

    ${({ $isMultiline }) =>
        $isMultiline &&
        css`
            text-align-vertical: top;
        `}
`;
