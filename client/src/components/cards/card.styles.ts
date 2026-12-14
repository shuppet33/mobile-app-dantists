import { styled } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

type CardContainerProps = {
    $isAccent: boolean;
};

export const CardContainer = styled.View.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'card' },
})<CardContainerProps>`
    background-color: ${({ $isAccent }) => ($isAccent ? COLORS.light : COLORS.surface)};
    border-radius: 16px;
    border-width: 1px;
    border-color: ${({ $isAccent }) => ($isAccent ? COLORS.light : COLORS.border)};
    padding: 20px;
    gap: 12px;
`;
