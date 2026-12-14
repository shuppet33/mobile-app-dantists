import { FlatList } from 'react-native';
import { css, styled, toStyleSheet } from 'styled-components/native';

import type { Doctor } from '$services/clinic.types';

export const Filters = styled.View`
    gap: 16px;
    padding-bottom: 4px;
`;

export const DoctorsList = styled(FlatList<Doctor>).attrs({
    dataSet: { layout: 'doctors-list' },
    contentContainerStyle: toStyleSheet(css`
        gap: 16px;
        padding-bottom: 16px;
    `),
})``;

export const CategoryScroll = styled.ScrollView.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'specialization-scroll' },
    contentContainerStyle: toStyleSheet(css`
        gap: 8px;
    `),
})``;

export const SearchRow = styled.View.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'doctor-search' },
})``;
