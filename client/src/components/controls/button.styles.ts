import type { PressableStateCallbackType } from 'react-native';
import { css, styled, toStyleSheet } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

type ButtonContainerProps = {
    $isSecondary: boolean;
    $isDisabled: boolean;
};

type ButtonLabelProps = {
    $isSecondary: boolean;
};

export const ButtonContainer = styled.Pressable<ButtonContainerProps>`
    min-height: 56px;
    padding: 14px 18px;
    background-color: ${({ $isSecondary }) => ($isSecondary ? COLORS.surface : COLORS.primary)};
    border-radius: 12px;
    border-width: ${({ $isSecondary }) => ($isSecondary ? 1 : 0)}px;
    border-color: ${COLORS.border};
    align-items: center;
    justify-content: center;
    opacity: ${({ $isDisabled }) => ($isDisabled ? 0.45 : 1)};
`;

export const ButtonLabel = styled.Text<ButtonLabelProps>`
    color: ${({ $isSecondary }) => ($isSecondary ? COLORS.primary : COLORS.surface)};
    font-size: 17px;
    font-weight: 600;
    text-align: center;
`;

const pressedStyle = toStyleSheet(css`
    opacity: 0.7;
`);

export const getButtonPressStyle = ({ pressed }: PressableStateCallbackType) =>
    pressed ? pressedStyle : undefined;
