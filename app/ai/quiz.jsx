import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Image,
  useWindowDimensions,
  PixelRatio,
} from 'react-native';
import { Colors } from '@/constants/Colors';
import { ThemeContext } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState, useContext, useEffect } from 'react';
import Markdown from 'react-native-markdown-display';
import Octicons from '@expo/vector-icons/Octicons';
import AntDesign from '@expo/vector-icons/AntDesign';
import axios from 'axios';

const Quiz = () => {
  const { width, height } = useWindowDimensions();
  const { colorScheme, theme } = useContext(ThemeContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [question, setQuestion] = useState('');
  const [choices, setChoices] = useState([]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [answerFeedback, setAnswerFeedback] = useState('');

  const styles = createStyleSheet(theme, colorScheme, width, height);

  const markdownStyles = {
    body: {
      fontSize: PixelRatio.getFontScale() * 15,
      color: colorScheme === 'dark' ? 'white' : 'black',
    },
    bullet_list: { paddingLeft: 10 },
    list_item: { flexDirection: 'row', justifyContent: 'flex-start' },
    strong: { fontWeight: 'bold' },
    em: { fontStyle: 'italic' },
  };

  const fetchQuestion = async () => {
    try {
      const initialPrompt = 'Ask only one question in a question form about a random word in English to translate into Bisaya and vice-versa. The choices should be in bullet forms of four and no indexes.';

      const response = await axios.post('https://chatgpt4o-ai-chatbot.p.rapidapi.com/chat2.php', {
        messages: [{ role: 'user', content: initialPrompt }],
      }, {
        headers: {
          'x-rapidapi-key': '3846a208a3msh8334235eeeff940p18a750jsn34521cdc36f4',
          'x-rapidapi-host': 'chatgpt4o-ai-chatbot.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
      });

      const botReply = response.data.response;
      const lines = botReply.split('\n').filter(Boolean);
      const questionText = lines[0];
      const extractedChoices = lines.slice(1).map(line => line.replace(/^- /, '').trim());

      setQuestion(questionText);
      setChoices(extractedChoices);
      setConversationHistory([
        { role: 'user', content: initialPrompt },
        { role: 'bot', content: botReply },
      ]);
    } catch (error) {
      console.error('API Error:', error);
    }
  };

  const handleChoiceSelection = async (choice) => {
    try {
      const updatedHistory = [
        ...conversationHistory,
        {
          role: 'user',
          content: `The user selected: "${choice}". Respond with only "Correct" if the answer is correct or "Incorrect" if it is not. No explanation needed.`,
        },
      ];

      const response = await axios.post('https://chatgpt4o-ai-chatbot.p.rapidapi.com/chat2.php', {
        messages: updatedHistory,
      }, {
        headers: {
          'x-rapidapi-key': '3846a208a3msh8334235eeeff940p18a750jsn34521cdc36f4',
          'x-rapidapi-host': 'chatgpt4o-ai-chatbot.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
      });

      const botReply = response.data.response.trim();
      setAnswerFeedback(botReply);
      setConversationHistory([
        ...updatedHistory,
        { role: 'bot', content: botReply },
      ]);
    } catch (error) {
      console.error('API Error:', error);
    }
  };

  useEffect(() => {
    fetchQuestion();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.quizContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerLabel}>Quiz</Text>
          <Pressable onPress={() => setIsSidebarOpen(!isSidebarOpen)}>
            <Octicons
              name={isSidebarOpen ? 'sidebar-collapse' : 'sidebar-expand'}
              size={24}
              color={Colors.dark.tint}
            />
          </Pressable>
        </View>

        <View style={styles.botMessageWrapper}>
          <Image source={require('@/assets/images/kasabot-head.png')} style={styles.botAvatar} />
          <View style={[styles.message, styles.botMessage]}>
            <Markdown style={markdownStyles}>{question}</Markdown>
          </View>
        </View>

        <View style={styles.answersContainer}>
          <Text style={styles.choicesLabel}>Choose the correct answer:</Text>
          <View style={styles.choicesContainer}>
            {choices.map((choice, index) => (
              <Pressable key={index} onPress={() => handleChoiceSelection(choice)}>
                <View style={styles.choiceContainer}>
                  <Text style={styles.choice}>{choice}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {answerFeedback && (
          <View
            style={[
              styles.responseContainer,
              { borderColor: answerFeedback === 'Correct' ? '#139F18' : '#B3261E' },
            ]}
          >
            <Text style={{
              fontWeight: '300',
              fontSize: 19,
              color: answerFeedback === 'Correct' ? '#139F18' : '#B3261E',
            }}>
              Your answer is {answerFeedback === 'Correct' ? 'correct!' : 'incorrect.'}
            </Text>
            <AntDesign
              name={answerFeedback === 'Correct' ? 'checkcircle' : 'closecircle'}
              size={24}
              color={answerFeedback === 'Correct' ? '#139F18' : '#B3261E'}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

function createStyleSheet(theme, colorScheme, width, height) {
  const isSmallScreen = width < 380;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : Colors.light.background,
    },
    quizContainer: {
      flex: 1,
      paddingHorizontal: width * 0.04,
      paddingVertical: height * 0.01,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: height * 0.015,
      paddingBottom: height * 0.01,
    },
    headerLabel: {
      color: Colors.dark.tint,
      fontSize: isSmallScreen ? 24 : 30,
      fontWeight: 'bold',
    },
    botAvatar: {
      width: width * 0.1,
      height: width * 0.1,
      marginBottom: height * 0.02,
    },
    botMessageWrapper: {
      flexDirection: 'column',
      marginBottom: height * 0.05,
    },
    message: {
      padding: width * 0.03,
      marginLeft: width * 0.02,
      borderRadius: 25,
      maxWidth: '80%',
    },
    botMessage: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.border : 'white',
      borderWidth: 2,
      borderColor: '#D13464',
      borderTopLeftRadius: 0,
    },
    answersContainer: {
      marginBottom: height * 0.08,
    },
    choicesLabel: {
      fontWeight: 'bold',
      fontSize: 14,
      color: colorScheme === 'dark' ? 'white' : 'gray',
      marginBottom: height * 0.015,
    },
    choicesContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 12,
    },
    choiceContainer: {
      width: width * 0.38,
      aspectRatio: 1,
      backgroundColor: '#D13464',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 15,
      elevation: 4,
    },
    choice: {
      fontWeight: 'bold',
      fontSize: 16,
      color: 'white',
      textAlign: 'center',
    },
    responseContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F0F0F0',
      padding: 12,
      marginHorizontal: 20,
      borderRadius: 20,
      borderWidth: 2,
      marginBottom: 20,
      gap: 10,
    },
  });
}

export default Quiz;
