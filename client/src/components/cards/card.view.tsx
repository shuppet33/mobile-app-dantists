import type { ReactNode } from 'react';

import { CardContainer } from './card.styles';

type CardProps = {
    children: ReactNode;
    isAccent?: boolean;
};

export const Card = ({ children, isAccent = false }: CardProps) => (
    <CardContainer $isAccent={isAccent}>{children}</CardContainer>
);
