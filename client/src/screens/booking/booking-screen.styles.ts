import { styled } from 'styled-components/native';

export const ServiceList = styled.View`
    gap: 10px;
`;

export const ConsentButton = styled.Pressable`
    flex-direction: row;
    gap: 12px;
    align-items: flex-start;
    min-height: 48px;
    padding: 8px 0px;
`;

export const ConsentText = styled.View`
    flex-grow: 1;
    flex-shrink: 1;
    flex-basis: 0px;
`;

export const SlotsGrid = styled.View`
    flex-direction: row;
    flex-wrap: wrap;
    gap: 8px;
`;

export const SlotItem = styled.View`
    width: 15%;
`;
