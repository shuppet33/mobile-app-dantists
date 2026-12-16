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
    width: 15%;
    flex-grow: 1;
    max-width: 105px;
`;

export const DateScroll = styled.ScrollView.attrs({
    contentContainerStyle: toStyleSheet(css`
        gap: 10px;
    `),
})`
    flex-grow: 0;
    flex-shrink: 0;
`;

export const ScheduleSection = styled.View`
    gap: 16px;
    min-width: 0px;
`;
