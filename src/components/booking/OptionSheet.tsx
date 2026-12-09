import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';
import Icon from '../Icon';
import BottomSheet from './BottomSheet';

type Props = {
  visible: boolean;
  title: string;
  options: string[];
  selected: string | null;
  onClose: () => void;
  onSelect: (value: string) => void;
};

/** Single-choice list in a bottom sheet (Area of Consultation). */
export default function OptionSheet({ visible, title, options, selected, onClose, onSelect }: Props) {
  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {options.map((o, i) => {
          const on = o === selected;
          return (
            <Pressable
              key={o}
              onPress={() => onSelect(o)}
              style={({ pressed }) => [
                styles.row,
                i < options.length - 1 && styles.divider,
                pressed && styles.pressed,
              ]}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
            >
              <Text style={[styles.label, on && styles.labelOn]}>{o}</Text>
              <View style={[styles.radio, on && styles.radioOn]}>
                {on && <Icon name="check" size={12} strokeWidth={3} color={colors.white} />}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  pressed: { opacity: 0.6 },
  label: { fontFamily: fonts.medium, fontSize: 14.5, color: colors.text },
  labelOn: { fontFamily: fonts.bold, color: colors.primary },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});
