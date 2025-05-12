import { Text, StyleSheet, Pressable, View, Animated, useWindowDimensions } from 'react-native';
import { useContext, useState, useRef, useEffect } from 'react';
import { ThemedView } from '@/components/ThemedView';
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from '@/context/ThemeContext';
import { Colors } from '@/constants/Colors';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { Audio } from 'expo-av';
import axios from 'axios';
import * as FileSystem from 'expo-file-system';

const VoiceTranslate = () => {

  const { width, height } = useWindowDimensions();

  const { colorScheme, theme } = useContext(ThemeContext);
  const [isResult, setIsResult] = useState(true);
  const [text, setText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState(null);

  const languages = ['English', 'Bisaya'];

  // Create a scale animation reference
  const scaleValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleValue, {
            toValue: 1.2,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(scaleValue, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      scaleValue.stopAnimation();
      scaleValue.setValue(1); 
    }
  }, [isRecording]);


  const styles = createStyleSheet(theme, colorScheme, width, height);


  const getMicrophonePermission = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access microphone is required!');
      return false;
    }
    return true;
  };


  const startRecording = async () => {
    const hasPermission = await getMicrophonePermission();
    if (!hasPermission) return; 

    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
  
      const { recording } = await Audio.Recording.createAsync(
        Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
      );
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    setIsRecording(false);
    setText(''); // Clear previous text
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log('Recording stopped and stored at', uri);
  
      // Now send `uri` to the Whisper API
      transcribeAudio(uri);
    } catch (err) {
      console.error('Failed to stop recording', err);
    }
  };

  const transcribeAudio = async (uri) => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        type: 'audio/mp4', // Whisper supports mp3, mp4, wav, m4a, webm
        name: 'audio.mp4',
      });
      formData.append('model', 'whisper-1');
  
      const response = await axios.post(
        'https://api.openai.com/v1/audio/transcriptions',
        formData,
        {
          headers: {
            'Authorization': 'Bearer sk-REPLACE_WITH_YOUR_KEY', // ilisan if maka subscribe na sa OpenAI Whisper
            'Content-Type': 'multipart/form-data',
          },
        }
      );
  
      const result = response.data;
      console.log('Transcription:', result.text);
      setText(result.text || 'No text found.');
    } catch (error) {
      console.error('Error with Whisper transcription:', error.response?.data || error.message);
      setText('Transcription failed.');
    }
  };
  

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={[styles.translation_container, isRecording && styles.translation_container_active]}>
        <ThemedView style={styles.translation_label_container}>
          <Pressable
            style={styles.dropdown_trigger}
            onPress={() => setDropdownVisible(!isDropdownVisible)}
          >
            <Text style={styles.translation_label}>{selectedLanguage}</Text>
            <MaterialIcons name="arrow-drop-down-circle" size={18} color="#633B48" />
          </Pressable>
        </ThemedView>

        {isDropdownVisible && (
          <View style={styles.dropdown}>
            {languages.map((lang) => (
              <Pressable
                key={lang}
                style={styles.dropdown_item}
                onPress={() => {
                  setSelectedLanguage(lang);
                  setDropdownVisible(false);
                }}
              >
                <Text style={styles.dropdown_text}>{lang}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <ThemedView style={styles.translation_input_container}>
          <Text style={[styles.translation_input, isRecording && styles.translation_input_active]}>
            {isRecording ? (selectedLanguage === 'English' ? 'I am listening...' : 'Naminaw ko...') : null}
          </Text>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.translation_container}>
        <ThemedView style={styles.translation_label_container}>
          <Text style={styles.translation_label}>Result:</Text>
        </ThemedView>
        <ThemedView style={styles.translation_input_container}>
          <Text style={[styles.translation_input, isResult && styles.translation_input_result]}>
            {text}
          </Text>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.recorder_container}>
        <Pressable
          onPress={() => {
            if (!isRecording) {
              setIsRecording(true);
              startRecording();
            } else {
              stopRecording();
            }
          }}
        >
          <Animated.View style={[styles.microphone_container, { transform: [{ scale: scaleValue }] }]}>
            <MaterialIcons name={isRecording ? 'stop' : 'keyboard-voice'} size={53} color="#FFF0F0" />
          </Animated.View>
        </Pressable>
        <Text style={styles.recorder_tooltip}>{isRecording ? 'Press to stop' : 'Press to speak'}</Text>
      </ThemedView>
    </SafeAreaView>
  );
};

function createStyleSheet(theme, colorScheme, width, height) {
  return StyleSheet.create({
    container: {
      flex: 1,
      padding: width * 0.05, 
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : Colors.light.background,
    },
    translation_container: {
      flexDirection: 'column',
      padding: width * 0.025,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      width: '100%',
      height: height * 0.3, 
      borderRadius: width * 0.02,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.005 },
      shadowOpacity: 0.3,
      shadowRadius: width * 0.02,
      elevation: 5,
      marginBottom: height * 0.02,
    },
    translation_container_active: {
      borderWidth: 1,
      borderColor: '#C91B4F',
    },
    translation_label_container: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      flexDirection: 'row',
      gap: width * 0.03,
    },
    translation_label: {
      color: colorScheme === 'dark' ? Colors.dark.text : '#606060',
      fontSize: width * 0.045, 
      fontWeight: '500',
    },
    translation_input_container: {
      justifyContent: 'center',
      width: width * 0.8,
      borderRadius: width * 0.02,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      padding: width * 0.04,
      alignItems: 'center',
    },
    translation_input: {
      width: '100%',
      padding: width * 0.025,
      fontSize: width * 0.05, 
      height: height * 0.12, 
      textAlignVertical: 'top',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      color: '#C91B4F',
      borderRadius: width * 0.02,
    },
    translation_input_active: {
      color: '#E1A0A0',
      fontWeight: 'bold',
    },
    translation_input_result: {
      color: '#C91B4F',
      fontWeight: '600',
    },
    dropdown_trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: width * 0.03,
    },
    dropdown: {
      position: 'absolute',
      top: height * 0.05, 
      left: width * 0.05, 
      backgroundColor: 'white',
      width: width * 0.3, 
      borderRadius: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      elevation: 3,
      zIndex: 10,
    },
    dropdown_item: {
      padding: width * 0.025,
      borderBottomWidth: 1,
      borderBottomColor: '#ddd',
    },
    dropdown_text: {
      color: '#333',
    },
    recorder_container: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: height * 0.03,
    },
    microphone_container: {
      width: width * 0.18, 
      height: width * 0.18, 
      borderRadius: width * 0.09, 
      borderWidth: 2,
      borderColor: '#FFE4EC',
      backgroundColor: '#C91B4F',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.4,
      shadowRadius: 4,
      elevation: 5,
    },
    recorder_tooltip: {
      marginTop: height * 0.02, 
      fontSize: width * 0.04, 
      color: '#A7A7A7',
      fontWeight: '500',
    },
  });
}


export default VoiceTranslate;
