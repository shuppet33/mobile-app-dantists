import { css, styled, toStyleSheet } from 'styled-components/native';

export const DoctorIdentity = styled.View`
    align-items: center;
    gap: 12px;
    padding: 12px 0px;
`;

export const DateOption = styled.View`
    width: 100px;
`;

export const Times = styled.View`
    flex-direction: row;
    flex-wrap: wrap;
    gap: 10px;
`;

export const TimeOption = styled.View`
    width: 30%;
    flex-grow: 1;
    min-width: 90px;
`;

export const DateScroll = styled.ScrollView.attrs({
    contentContainerStyle: toStyleSheet(css`
        gap: 10px;
    `),
})``;
