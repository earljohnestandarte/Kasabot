import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons'; 
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@/context/ThemeContext";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
            headerShown: false,
            tabBarStyle: {
              backgroundColor: Colors[colorScheme ?? 'light'].TabBarBackground, 
            },
          }}>
          <Tabs.Screen
            name="text_translate"
            options={{
              title: 'Translate',
              tabBarIcon: ({ color }) => <MaterialIcons name="translate" size={28} color={color} />,
            }}
          />
          <Tabs.Screen
            name="voice_translate"
            options={{
              title: 'Voice',
              tabBarIcon: ({ color }) => <MaterialIcons name="keyboard-voice" size={28} color={color} />,
            }}
          />
          <Tabs.Screen
            name="index"
            options={{
              title: 'Kasabot',
              tabBarIcon: ({ color }) => <MaterialCommunityIcons name="robot" size={28} color={color} />,
            }}
          />
          <Tabs.Screen
            name="favorites"
            options={{
              title: 'Favorites',
              tabBarIcon: ({ color }) => <AntDesign name="star" size={28} color={color} />,
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profile',
              tabBarIcon: ({ color }) => <MaterialIcons name="person" size={28} color={color} />,
            }}
          />
        </Tabs>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
