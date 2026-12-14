import { styled } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

export const Content = styled.View.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'home-content' },
})`
    gap: 24px;
`;

export const Section = styled.View`
    gap: 16px;
`;

export const ServiceGrid = styled.View.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'service-grid' },
})`
    flex-direction: row;
    flex-wrap: wrap;
    gap: 12px;
`;

export const ServiceCard = styled.Pressable.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'service-card' },
})`
    width: 47%;
    flex-grow: 1;
    min-height: 142px;
    padding: 16px;
    gap: 8px;
    background-color: ${COLORS.surface};
    border-width: 1px;
    border-color: ${COLORS.border};
    border-radius: 16px;
`;
