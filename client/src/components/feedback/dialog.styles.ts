import { styled } from 'styled-components/native';

export const Overlay = styled.View`
    flex-grow: 1;
    flex-shrink: 1;
    flex-basis: 0px;
    background-color: rgba(23, 33, 43, 0.45);
    align-items: center;
    justify-content: center;
    padding: 20px;
`;

export const DialogPanel = styled.View`
    width: 100%;
    max-width: 480px;
`;
