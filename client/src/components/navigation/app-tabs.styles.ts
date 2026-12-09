import type { TextStyle, ViewStyle } from 'react-native';
import { css, toStyleSheet } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

export const getTabBarStyle = (bottomInset: number): ViewStyle =>
    toStyleSheet(css`
        padding-top: 8px;
        background-color: ${COLORS.surface};
        border-top-color: ${COLORS.border};
        height: ${68 + bottomInset}px;
        padding-bottom: ${Math.max(bottomInset, 8)}px;
    `);

export const TAB_LABEL_STYLE: TextStyle = toStyleSheet(css`
    font-size: 13px;
`);
