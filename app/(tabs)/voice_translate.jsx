import { Text, StyleSheet, TextInput, Pressable, View, Animated } from 'react-native';
import { useContext, useState, useRef, useEffect } from 'react';
import { ThemedView } from '@/components/ThemedView';
import { ThemeContext } from '@/context/ThemeContext';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

const VoiceTranslate = () => {
  const { colorScheme, theme } = useContext(ThemeContext);
  const [isResult, setIsResult] = useState(true);
  const [text, setText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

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


  const styles = createStyleSheet(theme, colorScheme);

  return (
    <ThemedView style={styles.container}>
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
            setIsRecording(!isRecording);
            if (isRecording) setText('');
          }}
          android_ripple={{ color: 'rgba(255,255,255,0.3)', borderless: true }}
        >
          <Animated.View style={[styles.microphone_container, { transform: [{ scale: scaleValue }] }]}>
            <MaterialIcons name={isRecording ? 'stop' : 'keyboard-voice'} size={53} color="#FFF0F0" />
          </Animated.View>
        </Pressable>
        <Text style={styles.recorder_tooltip}>{isRecording ? 'Press to stop' : 'Press to speak'}</Text>
      </ThemedView>
    </ThemedView>
  );
};

function createStyleSheet(theme, colorScheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    translation_container: {
      flexDirection: 'column',
      padding: 10,
      backgroundColor: 'white',
      width: '100%',
      height: 240,
      borderRadius: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
      marginBottom: 20,
    },
    translation_container_active: {
      borderWidth: 1,
      borderColor: '#C91B4F',
    },
    translation_label_container: {
      backgroundColor: 'white',
      flexDirection: 'row',
      gap: 10,
    },
    translation_label: {
      color: '#606060',
    },
    translation_input_container: {
      justifyContent: 'center',
    },
    translation_input: {
      width: '100%',
      padding: 10,
      fontSize: 20,
      height: 100,
      textAlignVertical: 'top',
      backgroundColor: 'white',
      color: '#C91B4F',
    },
    translation_input_active: {
      color: '#E1A0A0',
      fontWeight: 'bold',
    },
    translation_input_result: {
      color: '#606060',
      fontWeight: '600',
    },
    dropdown_trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    dropdown: {
      position: 'absolute',
      top: 40,
      left: 10,
      backgroundColor: 'white',
      width: 120,
      borderRadius: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      elevation: 3,
      zIndex: 10,
    },
    dropdown_item: {
      padding: 10,
      borderBottomWidth: 1,
      borderBottomColor: '#ddd',
    },
    dropdown_text: {
      color: '#333',
    },
    recorder_container: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 20,
    },
    microphone_container: {
      width: 75,
      height: 75,
      borderRadius: 40,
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
      marginTop: 10,
      fontSize: 15,
      color: '#A7A7A7',
      fontWeight: '500',
    },
  });
}

export default VoiceTranslate;
