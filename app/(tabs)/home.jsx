import { Image, StyleSheet, Text, Pressable, Animated, useWindowDimensions, ScrollView } from 'react-native';
import { useContext, useEffect, useRef } from 'react';
import { Colors } from '@/constants/Colors';
import { ThemedView } from '@/components/ThemedView';
import { ThemeContext } from "@/context/ThemeContext";
import { auth } from '@/services/firebaseConfig';
import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter, Link } from 'expo-router';

export default function HomeScreen() {
  const { colorScheme, setColorScheme, theme } = useContext(ThemeContext);
  const { width, height } = useWindowDimensions();
  const styles = createStyleSheet(theme, colorScheme, width, height);
  const user = auth.currentUser;
  const displayName = user?.displayName || 'there';


  const fadeAnim = useRef(new Animated.Value(0)).current;
  const router = useRouter();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800, 
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ alignItems: 'center', justifyContent: 'center' }}>
        <Image
          source={require('@/assets/images/kasabot.png')}
          style={styles.image}
        />
        

        <Animated.View style={[styles.message_container, { opacity: fadeAnim }]}>
          <Text style={styles.message}>Hi {displayName}, how can I help you?</Text>
        </Animated.View>

        <ThemedView style={styles.card_container}>
          <Pressable onPress={() => router.push('/ai/quiz')}>
            <ThemedView style={styles.card}>
              <ThemedView style={styles.frame_container}>
                <ThemedView style={styles.image_container}>
                  <Image source={require('@/assets/images/quiz.png')} style={styles.flashcard_image} />
                </ThemedView>
              </ThemedView>
              <Text style={styles.details}>
                Help me practice my{"\n"}bisaya skills through{"\n"}quizzes
              </Text>
            </ThemedView>
          </Pressable>

          <Pressable onPress={() => router.push('/ai/chatbot')}>
            <ThemedView style={styles.card}>
              <ThemedView style={styles.frame_container}>
                <ThemedView style={styles.image_container}>
                  <Image source={require('@/assets/images/chatbot.png')} style={styles.chatbot_image} />
                </ThemedView>
              </ThemedView>
              <Text style={styles.details}>
                Let me chat Kasabot{"\n"}to find answers to my{"\n"}questions
              </Text>
            </ThemedView>
          </Pressable>
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyleSheet(theme, colorScheme, width, height) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : Colors.light.background,
    },
    image: {
      width: width * 0.8,
      height: width * 0.8,
      marginBottom: 20,
      marginTop: width * 0.2,
    },
    message: {
      fontSize: width * 0.045, // roughly 18 at 400px width
      fontWeight: '500',
      color: colorScheme === 'dark' ? 'white' : 'black',
    },
    message_container: {
      padding: width * 0.04,
      alignItems: 'center',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.border : 'white',
      borderWidth: 2,
      borderColor: colorScheme === 'dark' ? Colors.dark.tabIconSelected : Colors.light.tabIconSelected,
      borderTopRightRadius: width * 0.08,
      borderBottomRightRadius: width * 0.08,
      borderBottomLeftRadius: width * 0.08,
      zIndex: 10,
      marginTop: -height * 0.08,
      marginBottom: height * 0.1,
      shadowColor: colorScheme === 'dark' ? '#fff' : '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
    },
    card_container: {
      justifyContent: "space-evenly",
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colorScheme === 'dark' ? Colors.dark.cardBackground : '#DFC6C6',
      width: width * 0.85,
      height: height * 0.18,
      borderRadius: 12,
      shadowColor: colorScheme === 'dark' ? '#fff' : '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
    },
    card: {
      justifyContent: 'center',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.card : Colors.light.card,
      flexDirection: 'column',
      height: height * 0.18,
      width: width * 0.34,
      zIndex: 10,
      marginBottom: 30,
      borderRadius: 8,
      alignItems: 'center',
      shadowColor: colorScheme === 'dark' ? '#fff' : '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
      padding: 2
    },
    frame_container: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.card : Colors.light.card,
    },
    image_container: {
      justifyContent: 'center',
      alignItems: 'center',
      width: width * 0.15,
      height: width * 0.15,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.text : Colors.light.imageBackground,
      borderRadius: (width * 0.15) / 2,
      marginBottom: height * 0.012,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
    },
    flashcard_image: {
      width: width * 0.12,
      height: width * 0.12,
    },
    chatbot_image: {
      width: width * 0.15,
      height: width * 0.12,
    },
    details: {
      textAlign: 'center',
      color: Colors.dark.text,
      fontSize: width * 0.03,
      textShadowColor: colorScheme === 'dark' ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.25)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
    },
  });
}
