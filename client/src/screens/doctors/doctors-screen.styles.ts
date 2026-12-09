import { FlatList } from 'react-native';
import { css, styled, toStyleSheet } from 'styled-components/native';

import type { Doctor } from '$services/clinic.types';

export const Filters = styled.View`
    gap: 16px;
    padding-bottom: 4px;
`;

export const DoctorsList = styled(FlatList<Doctor>).attrs({
    contentContainerStyle: toStyleSheet(css`
        gap: 16px;
        padding-bottom: 16px;
    `),
})``;

export const CategoryScroll = styled.ScrollView.attrs({
    contentContainerStyle: toStyleSheet(css`
        gap: 8px;
    `),
})``;
