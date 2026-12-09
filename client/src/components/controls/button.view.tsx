import { ButtonContainer, ButtonLabel, getButtonPressStyle } from './button.styles';

type ButtonProps = {
    title: string;
    onPress: () => void;
    isDisabled?: boolean;
    isSecondary?: boolean;
    isSelected?: boolean;
};

export const Button = ({
    title,
    onPress,
    isDisabled = false,
    isSecondary = false,
    isSelected,
}: ButtonProps) => (
    <ButtonContainer
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: isDisabled, selected: isSelected }}
        disabled={isDisabled}
        onPress={onPress}
        $isSecondary={isSecondary}
        $isDisabled={isDisabled}
        style={getButtonPressStyle}
    >
        <ButtonLabel $isSecondary={isSecondary}>{title}</ButtonLabel>
    </ButtonContainer>
);
