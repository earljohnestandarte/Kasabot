import { StyleSheet, Text, View, TextInput, Pressable, ScrollView, Image, useWindowDimensions } from 'react-native';
import { Colors } from '@/constants/Colors';
import { ThemeContext } from '@/context/ThemeContext';
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useState, useContext } from 'react';
import { auth } from '@/services/firebaseConfig';
import axios from 'axios';
import Markdown from 'react-native-markdown-display';
import Octicons from '@expo/vector-icons/Octicons';

const Chatbot = () => {
  const user = auth.currentUser;
  const displayName = user?.displayName || 'there';

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { text: `Hi ${displayName}, how can I assist you today?`, fromBot: true },
  ]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [typing, setTyping] = useState(false); 
  const { colorScheme, theme } = useContext(ThemeContext);

  const { width, height } = useWindowDimensions();
  const styles = createStyleSheet(theme, colorScheme, width, height);

  const handleSendMessage = async () => {
    if (message.trim()) {
      const userMessage = { text: message, fromBot: false };
      setMessages(prev => [...prev, userMessage]);
      setMessage('');
      setTyping(true);

      try {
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
              { role: 'user', content: message }
            ],
          },
        };

        const response = await axios.request(options);
        const botReply = response.data.choices?.[0]?.message?.content?.trim() || 'Sorry, no response received.';

        // Simulate typing delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        setMessages(prev => [
          ...prev,
          { text: botReply, fromBot: true },
        ]);
      } catch (error) {
        console.error('API Error:', error.response?.data || error.message);
        setMessages(prev => [
          ...prev,
          { text: 'Error getting response from AI.', fromBot: true },
        ]);
      } finally {
        setTyping(false);
      }
    }
  };



  const markdownStyles = {
    body: {
      fontSize: 16,
      color: colorScheme === 'dark' ? 'white' : 'black',
    },
    bullet_list: {
      paddingLeft: 10,
    },
    list_item: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
    },
    strong: {
      fontWeight: 'bold',
    },
    em: {
      fontStyle: 'italic',
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.messagesContainer}>
        <View style={styles.header}>
          <Text style={styles.header_label}>Chatbot</Text>
          <Pressable onPress={() => setIsSidebarOpen(!isSidebarOpen)}>
            <Octicons name={isSidebarOpen ? 'sidebar-collapse' : 'sidebar-expand'} size={24} color={Colors.dark.tint} />
          </Pressable>
        </View>
      
        {messages.map((msg, index) => (
          msg.fromBot ? (
            <View key={index} style={styles.botMessageWrapper}>
              <Image source={require('@/assets/images/kasabot-head.png')} style={styles.botAvatar} />
              <View style={[styles.message, styles.botMessage]}>
                <Markdown style={markdownStyles}>{msg.text}</Markdown>
              </View>
            </View>
          ) : (
            <View key={index} style={[styles.message, styles.userMessage]}>
              <Text style={[styles.messageText, styles.userMessageText]}>
                {msg.text}
              </Text>
            </View>
          )
        ))}

        {typing && (
          <View style={styles.botMessageWrapper}>
            <Image source={require('@/assets/images/kasabot-head.png')} style={styles.botAvatar} />
            <View style={[styles.message, styles.botMessage]}>
              <Text style={[styles.messageText, styles.botMessageText]}>
                Typing...
              </Text>
            </View>
          </View>
        )}

      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder="Type your message..."
          placeholderTextColor="#D13464"
          multiline={true}
          numberOfLines={2}
        />
        <Pressable style={styles.sendButton} onPress={handleSendMessage}>
          <Text style={styles.sendButtonText}>Send</Text>
        </Pressable>
      </View>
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
    header: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: width * 0.04,
      paddingTop: height * 0.02,
      alignItems: 'center',
    },
    header_label: {
      color: Colors.dark.tint,
      fontSize: isSmallScreen ? 24 : 30,
      fontWeight: 'bold',
      alignSelf: 'center',
    },
    messagesContainer: {
      flex: 1,
      paddingHorizontal: width * 0.03,
      paddingVertical: height * 0.01,
    },
    message: {
      padding: width * 0.03,
      marginVertical: height * 0.005,
      borderRadius: 25,
      maxWidth: '80%',
    },
    botMessage: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.border : 'white',
      alignSelf: 'flex-start',
      borderWidth: 2,
      borderColor: '#D13464',
      borderTopLeftRadius: 0,
      marginLeft: width * 0.02,
      paddingVertical: height * 0.008,
      paddingHorizontal: width * 0.03,
      marginVertical: height * 0.004,
    },
    userMessage: {
      backgroundColor: '#D13464',
      alignSelf: 'flex-end',
      borderTopRightRadius: 0,
    },
    messageText: {
      fontSize: isSmallScreen ? 14 : 16,
    },
    botAvatar: {
      width: width * 0.09,
      height: width * 0.09,
      marginBottom: height * 0.005,
    },
    botMessageText: {
      color: 'black',
    },
    userMessageText: {
      color: 'white',
    },
    inputContainer: {
      flexDirection: 'row',
      padding: width * 0.03,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      borderTopWidth: 1,
      borderTopColor: Colors.dark.tint,
    },
    input: {
      flex: 1,
      borderRadius: 20,
      padding: width * 0.03,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : 'white',
      fontSize: isSmallScreen ? 14 : 16,
      marginRight: width * 0.02,
      borderWidth: 2,
      borderColor: '#D13464',
      textAlignVertical: 'top',
      color: colorScheme === 'dark' ? 'white' : 'black',
    },
    sendButton: {
      backgroundColor: '#D13464',
      paddingVertical: height * 0.015,
      paddingHorizontal: width * 0.05,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sendButtonText: {
      color: '#FFFFFF',
      fontSize: isSmallScreen ? 14 : 16,
      fontWeight: 'bold',
    },
  });
}

export default Chatbot;
