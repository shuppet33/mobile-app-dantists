import { Feather } from '@expo/vector-icons';

import { Typography } from '$components/text/typography.view';
import { COLORS } from '$constants/colors.constants';

import { ConsentButton, ConsentText } from './booking-screen.styles';

type BookingConsentProps = {
    hasConsent: boolean;
    hasSubmitted: boolean;
    onChangeConsent: (hasConsent: boolean) => void;
};

export const BookingConsent = ({
    hasConsent,
    hasSubmitted,
    onChangeConsent,
}: BookingConsentProps) => (
    <>
        <ConsentButton
            accessibilityRole="checkbox"
            accessibilityLabel="Согласие на обработку персональных данных"
            accessibilityState={{ checked: hasConsent }}
            onPress={() => onChangeConsent(!hasConsent)}
        >
            <Feather
                name={hasConsent ? 'check-square' : 'square'}
                size={24}
                color={COLORS.primary}
            />
            <ConsentText>
                <Typography>
                    Я согласен на обработку указанных данных для оформления записи. В демоверсии
                    данные сохраняются только на этом устройстве.
                </Typography>
            </ConsentText>
        </ConsentButton>
        {hasSubmitted && !hasConsent && (
            <Typography variant="error">Необходимо ваше согласие</Typography>
        )}
    </>
);
