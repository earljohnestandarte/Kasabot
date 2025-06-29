import React, { useContext, useState, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, Platform } from 'react-native';
import { ThemeContext } from '@/context/ThemeContext';
import { ThemedView } from '@/components/ThemedView';
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from '@/constants/Colors';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import AntDesign from '@expo/vector-icons/AntDesign';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '@/services/firebaseConfig'; 
import { getAuth } from 'firebase/auth'; 
import Animated, { LinearTransition } from 'react-native-reanimated';
import axios from 'axios';

const TextTranslate = () => {

  const { width, height } = useWindowDimensions();

  const { colorScheme, setColorScheme, theme } = useContext(ThemeContext);
  const [isResult, setIsResult] = useState(true);
  const [text, setText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeInput, setActiveInput] = useState('top'); 
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [translations, setTranslations] = useState([]);

  const debounceTimerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const auth = getAuth();
  const user = auth.currentUser;

  if (!user) {
    console.error("User is not authenticated");
    return;
  }
  // Set initial recent translations
  useEffect(() => {
  const load = async () => {
    try {
      const data = await fetchUserTranslations();
      setTranslations(data);
    } catch (error) {
      console.error('Failed to load translations:', error);
    }
  };
  load();
}, []);

  useEffect(() => {
    if (text.trim() === '') {
      setTranslatedText('');
      return;
    }

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(() => {
      const fromLang = activeInput === 'top'
        ? selectedLanguage
        : (selectedLanguage === 'Bisaya' ? 'English' : 'Bisaya');

      const toLang = activeInput === 'top'
        ? (selectedLanguage === 'Bisaya' ? 'English' : 'Bisaya')
        : selectedLanguage;

      handleTranslation(text, fromLang, toLang);
    }, 500);

    return () => clearTimeout(debounceTimerRef.current);
  }, [text, activeInput, selectedLanguage]);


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

  const saveUserTranslation = async (translation) => {
    const user = getAuth().currentUser;
    if (!user) {
      console.error('No authenticated user.');
      return null;
    }

    try {
      const translationsRef = collection(db, 'users', user.uid, 'translations');
      const docRef = await addDoc(translationsRef, translation);
      console.log('Translation saved for user:', user.uid);
      return docRef;
    } catch (e) {
      console.error('Error saving translation: ', e);
      return null;
    }
  };

  const fetchUserTranslations = async () => {
    const user = getAuth().currentUser;
    if (!user) {
      console.error('No authenticated user.');
      return [];
    }

    const translations = [];
    const translationsRef = collection(db, 'users', user.uid, 'translations');
    const q = query(translationsRef, orderBy('date', 'desc'));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      translations.push({
        id: doc.id,
        ...data,
        date: data.date && data.date.toDate ? data.date.toDate() : new Date(0), // fallback to epoch if no date
      });
    });

    return translations;
  };


  const handleTranslation = async (inputText = text, fromLang = 'English', toLang = 'Bisaya') => {
    if (isTranslating || !inputText.trim()) return;

    setIsTranslating(true);

    try {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const sourceLang = fromLang === 'English' ? 'en' : 'ceb';
      const targetLang = toLang === 'English' ? 'en' : 'ceb';

      const result = await translateText(inputText, sourceLang, targetLang, controller.signal);

      if (!result || typeof result !== 'string') {
        setTranslatedText('Translation failed.');
        return;
      }

      setTranslatedText(result);

      const latest = translations[0];
      const currentTranslationType = `${fromLang} to ${toLang}`;

      if (
        latest &&
        latest.from === inputText &&
        latest.to === result &&
        latest.translationType === currentTranslationType
      ) {
        return;
      }

      const newTranslation = {
        from: inputText,
        to: result,
        translationType: currentTranslationType,
        date: serverTimestamp(),
        isFavorite: false,
      };

      const docRef = await saveUserTranslation(newTranslation);

      if (docRef) {
        setTranslations((prev) => [
          {
            ...newTranslation,
            id: docRef.id,
            date: new Date(), // For immediate UI rendering
          },
          ...prev,
        ]);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Translation request aborted.');
      } else {
        console.error('Translation failed:', err);
        setTranslatedText('Translation failed.');
      }
    } finally {
      setIsTranslating(false);
    }
  };


  const toggleLanguage = () => {
    setSelectedLanguage((prevLang) => (prevLang === 'Bisaya' ? 'English' : 'Bisaya'));
    setText('');
    setTranslatedText('');
  };

  const handlePress = (inputPosition) => {
    if (activeInput !== inputPosition) {
      setText('');
      setTranslatedText('');
    }
    setActiveInput(inputPosition);
  };


  
  const toggleRecentTranslation = async (translationId) => {
  try {
    // Find the translation to toggle
    const translationToToggle = translations.find(t => t.id === translationId);
    if (!translationToToggle) return;

    const newFavoriteStatus = !translationToToggle.isFavorite;

    // ✅ Optimistically update the UI immediately
    setTranslations(prev =>
      prev.map(translation =>
        translation.id === translationId
          ? { ...translation, isFavorite: newFavoriteStatus }
          : translation
      )
    );

    // ✅ Then update Firestore in the background
    const docRef = doc(db, 'users', user.uid, 'translations', translationId);
    await updateDoc(docRef, { isFavorite: newFavoriteStatus });

    console.log("Toggle ID:", translationId);
    console.log("User UID:", user?.uid);
  } catch (error) {
    console.error("Failed to toggle favorite status in Firestore:", error);
    // Optionally rollback if needed (less common in non-critical updates)
  }
};



  const styles = createStyleSheet(theme, colorScheme, width, height);


  const renderItem = ({ item }) => (
    <ThemedView style={styles.recent_item}>
      <Text style={styles.recent_translation_type}>{item.translationType}</Text>
      <ThemedView style={styles.recent_item_row}>
        <Text style={styles.recent_from}>{item.from}</Text>
        <Pressable onPress={() => toggleRecentTranslation(item.id)}>
          <AntDesign
            name="star"
            size={20}
            color={item.isFavorite ? '#E8B931' : 'gray'}
          />
        </Pressable>
      </ThemedView>
      <Text style={styles.recent_to}>{item.to}</Text>
      <Text style={styles.recent_date}>
        {item.date instanceof Date
          ? item.date.toLocaleDateString()
          : 'Unknown date'}
      </Text>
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

      <Pressable onPress={() => handlePress('top')}>
        <ThemedView style={styles.translation_container}>
          <ThemedView style={styles.translation_label_container}>
            <Text style={styles.translation_label}>{selectedLanguage}</Text>
          </ThemedView>
          <ThemedView style={styles.translation_input_container}>
            {activeInput === 'top' ? (
              <TextInput
                style={styles.translation_input}
                multiline
                numberOfLines={5}
                onChangeText={setText}
                value={text}
              />
            ) : (
              <Text style={[styles.translation_input, isResult && styles.translation_input_result]}>
                {isTranslating ? 'Translating...' : translatedText}
              </Text>
            )}
          </ThemedView>
        </ThemedView>
      </Pressable>

      <Pressable onPress={() => handlePress('bottom')}>
        <ThemedView style={styles.translation_container}>
          <ThemedView style={styles.translation_label_container}>
            <Text style={styles.translation_label}>
              {selectedLanguage === 'Bisaya' ? 'English' : 'Bisaya'}
            </Text>
          </ThemedView>
          <ThemedView style={styles.translation_input_container}>
            {activeInput === 'bottom' ? (
              <TextInput
                style={styles.translation_input}
                multiline
                numberOfLines={5}
                onChangeText={setText}
                value={text}
              />
            ) : (
              <Text style={[styles.translation_input, isResult && styles.translation_input_result]}>
                {isTranslating ? 'Translating...' : translatedText}
              </Text>
            )}
          </ThemedView>
        </ThemedView>
      </Pressable>

      <ThemedView style={styles.recents_label_container}>
        <Text style={styles.recents_label}>Recent Translations</Text>
      </ThemedView>
      <ThemedView style={styles.recents_container}>
      {translations.length === 0 ? (
        <ThemedView style={styles.welcomeContainer}>
          <Text style={styles.welcomeTitle}>Welcome to TextTranslate!</Text>
          <Text style={styles.welcomeStep}>1. Enter text to translate in the input above.</Text>
          <Text style={styles.welcomeStep}>2. Choose your source and target languages.</Text>
          <Text style={styles.welcomeStep}>3. Tap the rotate icon to switch languages.</Text>
          <Text style={styles.welcomeStep}>4. Your recent translations will appear here.</Text>
        </ThemedView>
      ) : (
        <Animated.FlatList
          data={translations}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ flexGrow: 1 }}
          itemLayoutAnimation={LinearTransition}
          keyboardDismissMode="on-drag"
          ItemSeparatorComponent={() => <ThemedView style={{ backgroundColor: '#A7A7A7', width: '100%', height: 1 }} />}
        />
      )}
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

    welcomeContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: width * 0.05,
      borderRadius: width * 0.05,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white'
    },
    welcomeTitle: {
      fontSize: width * 0.06,
      fontWeight: '700',
      color: colorScheme === 'dark' ? '#fff' : '#C91B4F',
      marginBottom: width * 0.03,
      textAlign: 'center',
    },
    welcomeStep: {
      fontSize: width * 0.04,
      color: colorScheme === 'dark' ? '#ccc' : '#606060',
      marginVertical: width * 0.015,
      textAlign: 'left',
      alignSelf: 'flex-start', 
      paddingLeft: width * 0.03, 
      maxWidth: '100%', 
    },

  });
}

export default TextTranslate;
