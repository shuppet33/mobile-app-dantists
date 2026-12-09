import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { Typography } from '$components/text/typography.view';
import { COLORS } from '$constants/colors.constants';

import {
    Content,
    ContentScroll,
    Header,
    IconButton,
    KeyboardContainer,
    ScreenContainer,
    TitleContainer,
} from './screen.styles';

type ScreenProps = {
    title: string;
    children: ReactNode;
    hasProfile?: boolean;
    hasBack?: boolean;
    isScrollable?: boolean;
};

export const Screen = ({
    title,
    children,
    hasProfile = false,
    hasBack = false,
    isScrollable = true,
}: ScreenProps) => {
    const handleBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));

    const content = <Content>{children}</Content>;

    return (
        <ScreenContainer edges={['top', 'left', 'right']}>
            <Header>
                {hasBack && (
                    <IconButton
                        accessibilityRole="button"
                        accessibilityLabel="Назад"
                        onPress={handleBack}
                    >
                        <Feather name="arrow-left" size={24} color={COLORS.text} />
                    </IconButton>
                )}

                <TitleContainer>
                    <Typography variant="title">{title}</Typography>
                </TitleContainer>

                {hasProfile && (
                    <IconButton
                        accessibilityRole="button"
                        accessibilityLabel="Открыть профиль"
                        onPress={() => router.push('/profile')}
                    >
                        <Feather name="user" size={24} color={COLORS.primary} />
                    </IconButton>
                )}
            </Header>

            <KeyboardContainer behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                {isScrollable ? (
                    <ContentScroll keyboardShouldPersistTaps="handled">{content}</ContentScroll>
                ) : (
                    content
                )}
            </KeyboardContainer>
        </ScreenContainer>
    );
};
