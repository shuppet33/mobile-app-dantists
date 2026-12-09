import { ActivityIndicator } from 'react-native';

import { Button } from '$components/controls/button.view';
import { Typography } from '$components/text/typography.view';
import { COLORS } from '$constants/colors.constants';

import { FeedbackContainer } from './feedback.styles';

type FeedbackProps = { message?: string; isLoading?: boolean; onRetry?: () => void };

export const Feedback = ({
    message = 'Загружаем данные…',
    isLoading = false,
    onRetry,
}: FeedbackProps) => (
    <FeedbackContainer accessibilityLiveRegion="polite">
        {isLoading && <ActivityIndicator size="large" color={COLORS.primary} />}
        <Typography variant="muted">{message}</Typography>
        {onRetry && <Button title="Попробовать снова" onPress={onRetry} isSecondary />}
    </FeedbackContainer>
);
