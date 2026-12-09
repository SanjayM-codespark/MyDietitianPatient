import React from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, fonts, radius } from '../theme';

type Props = {
  title: string;
  description: string;
  image: ImageSourcePropType;
  selected: boolean;
  onPress: () => void;
};

export default function OptionCard({
  title,
  description,
  image,
  selected,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.pressed,
      ]}
    >
      <Image source={image} style={styles.icon} resizeMode="contain" />
      <View style={styles.texts}>
        <Text style={[styles.title, selected && styles.titleSelected]}>
          {title}
        </Text>
        <Text
          style={[styles.desc, selected && styles.descSelected]}
          numberOfLines={2}
        >
          {description}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardSelected: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  pressed: { transform: [{ scale: 0.985 }] },
  icon: { width: 40, height: 40 },
  texts: { flex: 1 },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.textSoft,
  },
  titleSelected: { color: colors.text },
  desc: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12.5,
    color: colors.textMuted,
  },
  descSelected: { color: colors.textBody },
});
