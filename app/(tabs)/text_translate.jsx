import React, { useContext, useState, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions } from 'react-native';
import { ThemeContext } from '@/context/ThemeContext';
import { ThemedView } from '@/components/ThemedView';
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from '@/constants/Colors';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import AntDesign from '@expo/vector-icons/AntDesign';
import { recent_translations } from '@/data/data';  
import Animated, { LinearTransition } from 'react-native-reanimated';
import axios from 'axios';

const TextTranslate = () => {

  const { width, height } = useWindowDimensions();

  const { colorScheme, setColorScheme, theme } = useContext(ThemeContext);
  const [isResult, setIsResult] = useState(true);
  const [text, setText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [translations, setTranslations] = useState([]);

  const debounceTimerRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Set initial recent translations
  useEffect(() => {
    setTranslations([...recent_translations].sort((a, b) => b.id - a.id)); // For now, we'll just use the array of objects, we will change this puhon if we add backend service
  }, []);

  // Handle translation with debounce effect
  useEffect(() => { 
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(() => {
      if (text.trim().length > 0) {
        handleTranslation();
      } else {
        setTranslatedText('');
      }
    }, 500); //Para dili magspam ang api call since automatic man ang api call, I do not want to use buttons

    return () => clearTimeout(debounceTimerRef.current);

  }, [text, selectedLanguage]);

  const translateText = async (text, sourceLang, targetLang) => {
    const encodedParams = new URLSearchParams();
    encodedParams.set('source_language', sourceLang);
    encodedParams.set('target_language', targetLang);
    encodedParams.set('text', text);

    const options = {
      method: 'POST',
      url: 'https://text-translator2.p.rapidapi.com/translate',
      headers: {
        'x-rapidapi-key': '3846a208a3msh8334235eeeff940p18a750jsn34521cdc36f4',// to be changed to make it more secure
        'x-rapidapi-host': 'text-translator2.p.rapidapi.com',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: encodedParams,
      signal: abortControllerRef.current?.signal,
    };

    try {
      const response = await axios.request(options);
      return response.data.data.translatedText;
    } catch (error) {
      if (axios.isCancel(error)) {
        console.log('Translation request canceled.');
      } else {
        console.error('Translation failed:', error);
      }
      return '';
    }
  };

  const handleTranslation = async () => {
    if (isTranslating) return; // Prevent stacking calls
    setIsTranslating(true);

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    const sourceLang = selectedLanguage === 'English' ? 'en' : 'ceb';
    const targetLang = selectedLanguage === 'English' ? 'ceb' : 'en';

    const result = await translateText(text, sourceLang, targetLang);

    if (!result) {
      setIsTranslating(false);
      return;
    }

    setTranslatedText(result);
    setIsTranslating(false);

    // Avoid duplicate if the exact same text is already the latest
    const latest = translations[0];
    if (
      latest &&
      latest.from === (selectedLanguage === 'English' ? text : result) &&
      latest.to === (selectedLanguage === 'English' ? result : text)
    ) {
      return;
    }

    const latestId = Math.max(...translations.map(t => t.id), 0);
    const nextId = latestId + 1;

    const newTranslation = {
      id: nextId,
      from: selectedLanguage === 'English' ? text : result,
      to: selectedLanguage === 'English' ? result : text,
      translationType: selectedLanguage === 'English' ? 'English to Bisaya' : 'Bisaya to English',
      date: new Date().toISOString(),
      isFavorite: false,
    };

    setTranslations(prev => [newTranslation, ...prev]);
  };
  

  const toggleLanguage = () => {
    setSelectedLanguage((prevLang) => (prevLang === 'Bisaya' ? 'English' : 'Bisaya'));
    setText('');
    setTranslatedText('');
  };

  const toggleRecentTranslation = (id) => {
    setTranslations(translations.map(translation => translation.id === id ? {...translation, isFavorite: !translation.isFavorite}: translation))
  }

  const styles = createStyleSheet(theme, colorScheme, width, height);

  const renderItem = ({ item }) => (
    <ThemedView style={styles.recent_item}>
      <Text style={styles.recent_translation_type}>{item.translationType}</Text>
      <ThemedView style={styles.recent_item_row}>
        <Text style={styles.recent_from}>{item.from}</Text>
        <Pressable onPress={() => toggleRecentTranslation(item.id)}>
          <AntDesign name="star" size={20} color={item.isFavorite ? '#E8B931' : 'gray'} />
        </Pressable>
      </ThemedView>
      <Text style={styles.recent_to}>{item.to}</Text>
      <Text style={styles.recent_date}>{new Date(item.date).toLocaleDateString()}</Text>
    </ThemedView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.toggle_translations_container}>
        <ThemedView style={styles.language_container}>
          <Text style={styles.language}>{selectedLanguage}</Text>
        </ThemedView>
        <Pressable onPress={toggleLanguage} style={({ pressed }) => [styles.toggle_button_container, { opacity: pressed ? 0.7 : 1 }]}>
          <FontAwesome6 name="arrows-rotate" size={24} color="white" />
        </Pressable>
        <ThemedView style={styles.language_container}>
          <Text style={styles.language}>{selectedLanguage === 'Bisaya' ? 'English' : 'Bisaya'}</Text>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.translation_container}>
        <ThemedView style={styles.translation_label_container}>
          <Text style={styles.translation_label}>{selectedLanguage}</Text>
        </ThemedView>
        <ThemedView style={styles.translation_input_container}>
          <TextInput
            style={styles.translation_input}
            multiline
            numberOfLines={5}
            onChangeText={setText}
            value={text}
          />
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.translation_container}>
        <ThemedView style={styles.translation_label_container}>
          <Text style={styles.translation_label}>{selectedLanguage === 'Bisaya' ? 'English' : 'Bisaya'}</Text>
        </ThemedView>
        <ThemedView style={styles.translation_input_container}>
          <Text style={[styles.translation_input, isResult && styles.translation_input_result]}>
            {isTranslating ? 'Translating...' : translatedText}
          </Text>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.recents_label_container}>
        <Text style={styles.recents_label}>Recent Translations</Text>
      </ThemedView>
      <ThemedView style={styles.recents_container}>
        <Animated.FlatList
          data={translations}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ flexGrow: 1 }}
          itemLayoutAnimation={LinearTransition}
          keyboardDismissMode="on-drag"
          ItemSeparatorComponent={() => <ThemedView style={{ backgroundColor: '#A7A7A7', width: '100%', height: 1 }} />}
        />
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
    toggle_translations_container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      padding: width * 0.05,
      gap: width * 0.04,
    },
    language_container: {
      backgroundColor: colorScheme === 'dark' ? '#633B48' : 'white',
      justifyContent: 'center',
      alignItems: 'center',
      padding: width * 0.025,
      width: width * 0.35,
      borderRadius: width * 0.02,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.005 },
      shadowOpacity: 0.3,
      shadowRadius: width * 0.02,
      elevation: 5,
    },
    toggle_button_container: {
      justifyContent: 'center',
      alignItems: 'center',
      padding: width * 0.025,
      backgroundColor: '#E66089',
      borderRadius: width * 0.02,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.005 },
      shadowOpacity: 0.3,
      shadowRadius: width * 0.02,
      elevation: 5,
    },
    language: {
      fontSize: width * 0.045,
      fontWeight: '500',
      color: colorScheme === 'dark' ? Colors.dark.text : '#606060',
    },
    translation_container: {
      flexDirection: 'column',
      padding: width * 0.025,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      width: '100%',
      height: height * 0.18,
      borderRadius: width * 0.02,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.005 },
      shadowOpacity: 0.3,
      shadowRadius: width * 0.02,
      elevation: 5,
      marginBottom: height * 0.015,
    },
    translation_label_container: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
    },
    translation_label: {
      fontSize: width * 0.045,
      fontWeight: '500',
      color: colorScheme === 'dark' ? Colors.dark.text : '#606060',
    },
    translation_input_container: {
      width: width * 0.8,
      borderRadius: width * 0.02,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      padding: width * 0.04,
      justifyContent: 'center',
      alignItems: 'center',
    },
    translation_input: {
      fontSize: width * 0.06,
      color: colorScheme === 'dark' ? Colors.dark.text : Colors.light.text,
      padding: width * 0.02,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      borderRadius: width * 0.02,
      width: '100%',
      color: colorScheme === 'dark' ? '#FFFFFF' :'#606060'
    },
    translation_input_result: {
      color: '#C91B4F',
      fontWeight: '600',
    },
    recents_container: {
      flexDirection: 'column',
      width: '100%',
      flex: 1,
      borderRadius: width * 0.02,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.005 },
      shadowOpacity: 0.3,
      shadowRadius: width * 0.02,
      elevation: 5,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
    },
    recents_label_container: {
      flexDirection: 'row',
      marginBottom: height * 0.01,
      width: '100%',
    },
    recents_label: {
      color: '#C91B4F',
    },
    recent_item: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      padding: width * 0.025,
      marginBottom: 1,
      borderRadius: width * 0.015,
      position: 'relative',
    },
    recent_item_row: {
      flexDirection: 'row',
      backgroundColor: 'white',
      justifyContent: 'space-between',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
    },
    recent_translation_type: {
      color: colorScheme === 'dark' ? '#C0C0C0' : '#A7A7A7',
      fontSize: width * 0.027,
    },
    recent_from: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      fontSize: width * 0.045,
      fontWeight: 'bold',
      color: colorScheme === 'dark' ? Colors.dark.text : Colors.light.text,
    },
    recent_to: {
      fontSize: width * 0.045,
      fontWeight: 'bold',
      color: '#C91B4F',
    },
    recent_date: {
      position: 'absolute',
      bottom: height * 0.01,
      right: width * 0.025,
      fontSize: width * 0.03,
      color: colorScheme === 'dark' ? '#C0C0C0' : '#A7A7A7',
    },
  });
}


export default TextTranslate;
