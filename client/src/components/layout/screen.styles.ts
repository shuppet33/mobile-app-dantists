import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { css, styled, toStyleSheet } from 'styled-components/native';

import { COLORS } from '$constants/colors.constants';

const FLEX_BASIS = Platform.OS === 'web' ? '0%' : '0px';

export const ScreenContainer = styled(SafeAreaView)`
    flex-grow: 1;
    flex-shrink: 1;
    flex-basis: ${FLEX_BASIS};
    background-color: ${COLORS.background ?? '#fff'};
`;

export const Header = styled.View.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'screen-header' },
})`
    flex-direction: row;
    align-items: center;
    padding: 12px 10px;
`;

export const TitleContainer = styled.View`
    flex-grow: 1;
    flex-shrink: 1;
    flex-basis: ${FLEX_BASIS};
    align-items: center;
`;

export const IconButton = styled.Pressable`
    padding: 8px;
    min-width: 40px;
    align-items: center;
    justify-content: center;
`;

export const KeyboardContainer = styled.KeyboardAvoidingView`
    flex-grow: 1;
    flex-shrink: 1;
    flex-basis: ${FLEX_BASIS};
`;

export const Content = styled.View.attrs<{ dataSet: { layout: string } }>({
    dataSet: { layout: 'screen-content' },
})`
    flex-grow: 1;
    flex-shrink: 1;
    flex-basis: ${FLEX_BASIS};
    padding-left: 10px;
    padding-right: 10px;
`;

export const ContentScroll = styled.ScrollView.attrs({
    contentContainerStyle: toStyleSheet(css`
        flex-grow: 1;
    `),
})``;
