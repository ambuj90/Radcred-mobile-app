import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { colors } from '../styles/colors';

const LOGO_URL = 'https://radcred.com/media/2022/11/RadCred-Logo-Small-Size.png';

export const Header = ({ title, leftIcon, rightIcon, onLeftPress, onRightPress, showLogo = false, style }) => {
  return (
    <SafeAreaView style={[styles.safeArea, style]}>
      <View style={styles.container}>
        <View style={styles.leftContainer}>
          {leftIcon && (
            <TouchableOpacity onPress={onLeftPress} style={styles.iconButton}>
              <Text style={styles.iconText}>{leftIcon}</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.titleContainer}>
          {showLogo ? (
            <Image 
              source={{ uri: LOGO_URL }}
              style={styles.logo}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
          )}
        </View>
        
        <View style={styles.rightContainer}>
          {rightIcon && (
            <TouchableOpacity onPress={onRightPress} style={styles.iconButton}>
              <Text style={styles.iconText}>{rightIcon}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.primary
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: colors.primary
  },
  leftContainer: {
    width: 48,
    alignItems: 'flex-start'
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rightContainer: {
    width: 48,
    alignItems: 'flex-end'
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textWhite
  },
  logo: {
    width: 120,
    height: 36
  },
  iconButton: {
    padding: 8
  },
  iconText: {
    fontSize: 20,
    color: colors.textWhite
  }
});
