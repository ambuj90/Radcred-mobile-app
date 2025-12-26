import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../styles/colors';

const NavItem = ({ label, icon, active, onPress }) => (
  <TouchableOpacity style={styles.navItem} onPress={onPress}>
    <Text style={[styles.icon, active && styles.activeIcon]}>{icon}</Text>
    <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
  </TouchableOpacity>
);

export const BottomNav = ({ state, descriptors, navigation }) => {
  const icons = {
    Dashboard: '📊',
    Income: '💰',
    Expenses: '💳',
    Savings: '🎯',
    Profile: '👤'
  };

  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || options.title || route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <NavItem
            key={route.key}
            label={label}
            icon={icons[route.name] || '📱'}
            active={isFocused}
            onPress={onPress}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 20,
    paddingTop: 8
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4
  },
  icon: {
    fontSize: 24,
    marginBottom: 2
  },
  activeIcon: {
    transform: [{ scale: 1.1 }]
  },
  label: {
    fontSize: 10,
    color: colors.textSecondary
  },
  activeLabel: {
    color: colors.primary,
    fontWeight: '600'
  }
});
