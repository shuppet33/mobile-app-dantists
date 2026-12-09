import { styled } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

export const AvatarContainer = styled.View`
    width: 72px;
    height: 72px;
    border-radius: 24px;
    background-color: ${COLORS.light};
    align-items: center;
    justify-content: center;
`;
