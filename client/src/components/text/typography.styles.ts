import { css, styled } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

export type TypographyVariant =
    'title' | 'heading' | 'body' | 'muted' | 'error' | 'success' | 'caption';

type TextContentProps = {
    $variant: TypographyVariant;
};

const getVariantStyles = (variant: TypographyVariant) => {
    switch (variant) {
        case 'title':
            return css`
                font-size: 28px;
                font-weight: 700;
                line-height: 35px;
                color: ${COLORS.text};
            `;
        case 'heading':
            return css`
                font-size: 21px;
                font-weight: 600;
                line-height: 28px;
                color: ${COLORS.text};
            `;
        case 'body':
            return css`
                font-size: 17px;
                line-height: 25px;
                color: ${COLORS.text};
            `;
        case 'caption':
            return css`
                font-size: 14px;
                line-height: 21px;
                color: ${COLORS.muted};
            `;
        case 'muted':
            return css`
                font-size: 16px;
                line-height: 24px;
                color: ${COLORS.muted};
            `;
        case 'error':
            return css`
                font-size: 16px;
                line-height: 24px;
                color: ${COLORS.error};
            `;
        case 'success':
            return css`
                font-size: 16px;
                line-height: 24px;
                color: ${COLORS.success};
            `;
    }
};

export const TextContent = styled.Text<TextContentProps>`
    ${({ $variant }) => getVariantStyles($variant)}
`;
