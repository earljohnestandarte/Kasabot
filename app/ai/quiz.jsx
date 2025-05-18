import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Image,
  useWindowDimensions,
  PixelRatio,
  ActivityIndicator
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
  const [loading, setLoading] = useState(false);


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
    setLoading(true);
    try {
      const prompt =
        'Ask only one multiple-choice quiz question about translating a random English word into Bisaya or vice versa. Provide four answer choices in bullet points (no numbers), and do not include any explanation.';

      const options = {
        method: 'POST',
        url: 'https://chat-gpt26.p.rapidapi.com/',
        headers: {
          'x-rapidapi-key': '098ffecb50msh3eb7f99ae737c06p115002jsnf3c64043bce3',
          'x-rapidapi-host': 'chat-gpt26.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
        data: {
          model: 'GPT-4.1-Mini',
          messages: [
            { role: 'system', content: 'You are a helpful quiz bot.' },
            { role: 'user', content: prompt },
          ],
        },
      };

      const response = await axios.request(options);
      const botReply = response.data.choices?.[0]?.message?.content?.trim() || 'No question received.';

      // Parsing question and choices from the bot reply
      const lines = botReply.split('\n').filter(Boolean);
      const questionText = lines[0] || '';
      const extractedChoices = lines.slice(1).map(line => line.replace(/^[-*]\s*/, '').trim());

      setQuestion(questionText);
      setChoices(extractedChoices);
      setConversationHistory([
        { role: 'user', content: prompt },
        { role: 'assistant', content: botReply },
      ]);
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };


    const handleChoiceSelection = async (choice) => {
    try {
      const prompt = `The user selected: "${choice}". Respond only with "Correct" if it is the correct answer, or "Incorrect" if not. No explanation needed.\n\n${conversationHistory
        .map(entry => `${entry.role === 'user' ? 'User' : 'Assistant'}: ${entry.content}`)
        .join('\n')}`;

      const options = {
        method: 'POST',
        url: 'https://chat-gpt26.p.rapidapi.com/',
        headers: {
          'x-rapidapi-key': '098ffecb50msh3eb7f99ae737c06p115002jsnf3c64043bce3',
          'x-rapidapi-host': 'chat-gpt26.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
        data: {
          model: 'GPT-4.1-Mini',
          messages: [
            { role: 'system', content: 'You are a quiz assistant.' },
            { role: 'user', content: prompt },
          ],
        },
      };

      const response = await axios.request(options);
      const botReply = response.data.choices?.[0]?.message?.content?.trim() || 'No feedback received.';

      setAnswerFeedback(botReply);
      setConversationHistory([
        ...conversationHistory,
        { role: 'user', content: `The user selected: "${choice}".` },
        { role: 'assistant', content: botReply },
      ]);
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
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

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: height * 0.2 }}>
            <ActivityIndicator size="large" color="#D13464" />
            <Text style={{ marginTop: 10, color: theme.text }}>Loading question...</Text>
          </View>
        ) : (
          <>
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
          </>
        )}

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
