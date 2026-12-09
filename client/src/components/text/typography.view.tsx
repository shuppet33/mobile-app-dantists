import type { ReactNode } from 'react';

import type { TypographyVariant } from './typography.styles';
import { TextContent } from './typography.styles';

type TypographyProps = {
    children: ReactNode;
    variant?: TypographyVariant;
};

export const Typography = ({ children, variant = 'body' }: TypographyProps) => {
    const isHeading = variant === 'title' || variant === 'heading';

    return (
        <TextContent accessibilityRole={isHeading ? 'header' : 'text'} $variant={variant}>
            {children}
        </TextContent>
    );
};
