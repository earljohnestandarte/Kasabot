import { Image, StyleSheet, Platform, Text, Pressable } from 'react-native';
import { useContext } from 'react';
import { Colors } from '@/constants/Colors';
import { ThemedView } from '@/components/ThemedView';
import { ThemeContext } from "@/context/ThemeContext";

export default function HomeScreen() {
  const { colorScheme, setColorScheme, theme } = useContext(ThemeContext);

  const styles = createStyleSheet(theme, colorScheme);

  return (
    <ThemedView style={styles.container}>
      <Image
        source={require('@/assets/images/kasabot.png')}
        style={styles.image}
      />
      <ThemedView style={styles.message_container}>
        <Text style={styles.message}>Hi Franzhane, how can I help you?</Text>
      </ThemedView>

      <ThemedView style={styles.card_container}>

        <Pressable>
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

        <Pressable>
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

    </ThemedView>
  );
}

function createStyleSheet(theme, colorScheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    image: {
      width: 300,
      height: 300,
      marginBottom: 20,
    },
    message: {
      fontSize: 18,
      fontWeight: '500',
      color: colorScheme === 'dark' ? 'white' : 'black',
    },
    message_container: {
      padding: 16,
      alignItems: 'center',
      backgroundColor: colorScheme === 'dark' ? 'black' : 'white',
      borderWidth: 2,
      borderColor: Colors.light.tabIconSelected,
      borderTopRightRadius: 30,
      borderBottomRightRadius: 30,
      borderBottomLeftRadius: 30,
      zIndex: 10,
      marginTop: -65,
      marginBottom: 80,
    },
    card_container: {
      justifyContent: "space-evenly",
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#DFC6C6",
      width: 300,
      height: 120,
      borderRadius: 12,
    },
    card: {
      justifyContent: 'center',
      backgroundColor: '#D13464',
      flexDirection: 'column',
      height: 120,
      width: 120,
      zIndex: 10,
      marginBottom: 30,
      borderRadius: 8,
      alignItems: 'center',
    },
    frame_container: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#D13464',
    },
    image_container: {
      justifyContent: 'center',
      alignItems: 'center',
      width: 53,
      height: 53,
      backgroundColor: 'white',
      borderRadius: 32
    },
    flashcard_image: {
      width: 44,
      height: 44,
    },
    chatbot_image: {
      width: 59,
      height: 47,
    },
    details: {
      textAlign: 'center',
      color: 'white',
      fontSize: 10,
    },
  });
}
