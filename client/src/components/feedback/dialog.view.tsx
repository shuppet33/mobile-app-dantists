import { Modal } from 'react-native';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Typography } from '$components/text/typography.view';

import { DialogPanel, Overlay } from './dialog.styles';

type DialogProps = {
    title: string;
    message: string;
    isVisible: boolean;
    onClose: () => void;
    onConfirm?: () => void;
};

export const Dialog = ({ title, message, isVisible, onClose, onConfirm }: DialogProps) => (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onClose}>
        <Overlay accessibilityViewIsModal>
            <DialogPanel>
                <Card>
                    <Typography variant="heading">{title}</Typography>
                    <Typography>{message}</Typography>
                    {onConfirm && <Button title="Отменить запись" onPress={onConfirm} />}
                    <Button
                        title={onConfirm ? 'Оставить запись' : 'Понятно'}
                        isSecondary
                        onPress={onClose}
                    />
                </Card>
            </DialogPanel>
        </Overlay>
    </Modal>
);
