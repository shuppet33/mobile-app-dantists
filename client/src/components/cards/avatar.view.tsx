import { Feather } from '@expo/vector-icons';

import { COLORS } from '$constants/colors.constants';

import { AvatarContainer } from './avatar.styles';

export const Avatar = () => (
    <AvatarContainer accessible={false}>
        <Feather name="user" color={COLORS.primary} size={36} />
    </AvatarContainer>
);
