import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Category } from '../types/expense';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../constants/categories';

interface Props {
  category: Category;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'md' }: Props) {
  const color = CATEGORY_COLORS[category];
  const icon = CATEGORY_ICONS[category] as any;
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: color + '22' },
        isSmall && styles.badgeSm,
      ]}
    >
      <MaterialIcons
        name={icon}
        size={isSmall ? 12 : 14}
        color={color}
      />
      <Text style={[styles.label, { color }, isSmall && styles.labelSm]}>
        {category}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  labelSm: {
    fontSize: 10,
  },
});
