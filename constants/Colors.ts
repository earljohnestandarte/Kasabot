/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import BlurTabBarBackground from "@/components/ui/TabBarBackground.ios";

export const tintColor = '#C91B4F';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#FFF0F0',
    TabBarBackground: '#FBF6F8',
    tint: tintColor,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColor,
    cardBackground: '#F0F0F0',
    card: '#D13464',
    border: '#ccc',
    imageBackground: '#ffffff',
  },
  dark: {
    text: '#ECEDEE',
    background: '#2C0A15',
    TabBarBackground: '#1D070E',
    secondaryBackground: '#3B1F28',
    tint: tintColor,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColor,
    cardBackground: '#633B48',
    card: '#D13464',
    border: '#444',
    imageBackground: '#333',
  },
};
