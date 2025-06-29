import { Text, StyleSheet, TextInput, Pressable, useWindowDimensions, ActivityIndicator, View } from 'react-native';
import { useState, useEffect, useContext, } from 'react';
import { ThemeContext } from '@/context/ThemeContext';
import { ThemedView } from '@/components/ThemedView';
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import Animated, { LinearTransition, FadeIn, FadeOut, ZoomIn, ZoomOut, useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/services/firebaseConfig'; // ensure your Firebase config is properly imported
import { onAuthStateChanged } from "firebase/auth";
import { Colors } from '@/constants/Colors';

const favorites = () => {
  const { colorScheme, theme } = useContext(ThemeContext);
  const { width, height } = useWindowDimensions();

  const [searchText, setSearchText] = useState('');
  const [filteredResults, setFilteredResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isVoiceSearchPopupVisible, setVoiceSearchPopupVisible] = useState(false);
  const [favoriteTranslations, setFavoriteTranslations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [dateRange, setDateRange] = useState('Previous 7 Days');
  const dateRanges = ['Today', 'Previous 7 Days', 'Previous 30 Days', 'This Year', 'All Time'];

  const styles = createStyleSheet(theme, colorScheme, width, height);

  const user = auth.currentUser;

  const fetchFavoriteTranslations = async (user) => {
    try {
      setIsLoading(true); 
      const userId = user.uid;

      const q = query(
        collection(db, "users", userId, "translations"),
        where('isFavorite', '==', true)
      );

      const querySnapshot = await getDocs(q);

      const favoritesArray = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        favoritesArray.push({
          id: doc.id,
          ...data,
          date: data.date && data.date.toDate ? data.date.toDate() : new Date(0),
        });
      });

      setFavoriteTranslations(favoritesArray);             
    } catch (error) {
      console.error('Error fetching favorite translations:', error);
    } finally {
      setIsLoading(false)
    }
  };


  useEffect(() => {
    if (searchText.trim() === '') {
      setIsSearching(false);
      setFilteredResults([]);
    } else {
      handleSearch();
    }
  }, [searchText]);

  useEffect(() => {
    setIsSearching(false);
    setFilteredResults([]);
  }, [dateRange]);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchFavoriteTranslations(user);
      } else {
        console.log("No user is logged in.");
      }
    });

    return unsubscribe;
  }, []);


  const handleSearch = () => {
    if (searchText.trim() === '') {
      setIsSearching(false);
      setFilteredResults([]);
      return;
    }
    const results = favoriteTranslations.filter(item =>
      item.from.toLowerCase().includes(searchText.toLowerCase()) ||
      item.to.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredResults(results);
    setIsSearching(true);
  };
  
  const filterByDateRange = (range, translations) => {
    const currentDate = new Date();
    let filtered = translations;

    switch (range) {
      case 'Today':
        filtered = filtered.filter(item => {
          const translationDate = new Date(item.date);
          return translationDate.toDateString() === currentDate.toDateString();
        });
        break;
      case 'Previous 7 Days':
        filtered = filtered.filter(item => {
          const translationDate = new Date(item.date);
          const diffTime = Math.abs(currentDate - translationDate);
          return diffTime <= (7 * 24 * 60 * 60 * 1000);
        });
        break;
      case 'Previous 30 Days':
        filtered = filtered.filter(item => {
          const translationDate = new Date(item.date);
          const diffTime = Math.abs(currentDate - translationDate);
          return diffTime <= (30 * 24 * 60 * 60 * 1000);
        });
        break;
      case 'This Year':
        filtered = filtered.filter(item => {
          const translationDate = new Date(item.date);
          return translationDate.getFullYear() === currentDate.getFullYear();
        });
        break;
      case 'All Time':
      default:
        break;
    }

    return filtered;
  };
  const handleUnfavorite = async (itemId) => {
    // Optimistically update UI
    setFavoriteTranslations((prev) =>
      prev.filter((item) => item.id !== itemId)
    );

    // Remove from Firebase in the background
    try {
      const userId = user.uid;
      const translationRef = collection(db, "users", userId, "translations");
      const q = query(translationRef, where("__name__", "==", itemId));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const docRef = querySnapshot.docs[0].ref;
        await updateDoc(docRef, { isFavorite: false }); // <- ✅ This is the fix
      }
    } catch (error) {
      console.error("Failed to update Firebase:", error);
      // (Optional) Revert local state if needed
    }
  };


  useEffect(() => {
    if (searchText.trim() === '') {
      setIsSearching(false);
      setFilteredResults([]);
    }
  }, [searchText]);
  
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isVoiceSearchPopupVisible) {
      scale.value = withRepeat(withTiming(1.2, { duration: 800 }), -1, true);
    } else {
      scale.value = withTiming(1, { duration: 200 });
    }
  }, [isVoiceSearchPopupVisible]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));


  const favorite_translations = isSearching
    ? filteredResults
    : filterByDateRange(dateRange, favoriteTranslations);


  
  const renderItem = ({ item }) => (
    <ThemedView style={styles.translation_item}>
      <Text style={styles.translation_type}>{item.translationType}</Text>

      <ThemedView style={styles.translation_row}>
        <Text style={styles.translation_from}>{item.from}</Text>
        <Pressable onPress={() => handleUnfavorite(item.id)}>
          <AntDesign name="star" size={20} color="#E8B931" />
        </Pressable>
      </ThemedView>

      <Text style={styles.translation_to}>{item.to}</Text>
      <Text style={styles.translation_date}>{new Date(item.date).toLocaleDateString()}</Text>
    </ThemedView>
  );


  return (
    <SafeAreaView style={styles.container}>

      <ThemedView style={styles.search_container}>
        <ThemedView style={styles.text_search_container}>
          <TextInput 
            placeholder='Search favorite translations'
            placeholderTextColor={colorScheme === 'dark' ? '#C0C0C0' : '#A7A7A7'}
            style={styles.text_input}
            value={searchText}
            onChangeText={setSearchText}
          />
          <Pressable onPress={handleSearch}>
            <ThemedView style={styles.search_button_container}>
              <AntDesign name="search1" size={24} color="white" />
            </ThemedView>
          </Pressable>
        </ThemedView>

        <Pressable onPress={() => setVoiceSearchPopupVisible(true)}>
          <ThemedView style={styles.voice_search_container}>
            <MaterialIcons 
              name='keyboard-voice' 
              size={24} 
              color={colorScheme === 'dark' ? 'white' : '#633B48'} 
            />
          </ThemedView>
        </Pressable>
      </ThemedView>

      {isVoiceSearchPopupVisible && (
        <Animated.View
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(200)}
          style={styles.voicePopup}
        >
          <Text style={styles.voicePopupTitle}>Search with Voice</Text>

          <Animated.View style={[styles.micWrapper, pulseStyle]}>
            <MaterialIcons name="keyboard-voice" size={32} color="#845564" />
          </Animated.View>

          <Text style={styles.listeningText}>Listening...</Text>

          <Pressable style={styles.closeButton} onPress={() => setVoiceSearchPopupVisible(false)}>
            <AntDesign name="plus" size={24} color="#C72355" style={{ transform: [{ rotate: '45deg' }] }} />
          </Pressable>
        </Animated.View>
      )}


      <ThemedView style={styles.translation_label_container}>
        <Text style={styles.translation_label}>Favorite text translations</Text>
        <Pressable onPress={() => setDropdownVisible(!isDropdownVisible)}>
          <ThemedView style={styles.dropdown_container}>
            <Text style={{ marginLeft: 10, color: 'white' }}>{dateRange}</Text>
            <MaterialIcons name="arrow-drop-down" size={24} color="white" />
          </ThemedView>
        </Pressable>
      </ThemedView>

      {isDropdownVisible && (
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          style={styles.dropdown}
        >
          {dateRanges.map((range) => (
            <Pressable
              key={range}
              style={styles.dropdown_item}
              onPress={() => {
                setDateRange(range); 
                setDropdownVisible(false); 
              }}
            >
              <Text style={styles.dropdown_text}>{range}</Text> 
            </Pressable>
          ))}
        </Animated.View>
      )}



      <ThemedView style={styles.translation_list_container}>
        <ThemedView style={styles.favorites_container}>
          {isLoading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#D33867" />
            </View>
          ) : (
            <Animated.FlatList
              data={isSearching ? filteredResults : favorite_translations}
              renderItem={renderItem}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={{ flexGrow: 1 }}
              itemLayoutAnimation={LinearTransition}
              keyboardDismissMode="on-drag"
              ItemSeparatorComponent={() => (
                <ThemedView style={styles.item_separator} />
              )}
            />
          )}
        </ThemedView>
      </ThemedView>

    </SafeAreaView>
  );
};

export default favorites;

function createStyleSheet(theme, colorScheme, width, height) {
  return StyleSheet.create({
    container: {
      flex: 1,
      padding: width * 0.05,
      justifyContent: 'center',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : Colors.light.background,
    },
    search_container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: width * 0.03,
      width: '100%',
      height: height * 0.06,
    },
    text_search_container: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      borderRadius: width * 0.08,
      alignItems: 'center',
      justifyContent: 'space-between', 
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.005 },
      shadowOpacity: 0.3,
      shadowRadius: width * 0.02,
      elevation: 5,
      gap: width * 0.015,
      marginBottom: width * 0.02,
    },
    text_input: {
      fontSize: width * 0.04,
      color: theme.text,
      marginLeft: width * 0.025,
      flexShrink: 1,
      maxWidth: '85%', 
    },
    search_button_container: {
      justifyContent: 'center',
      alignItems: 'center',
      width: width * 0.09,
      height: width * 0.09,
      borderRadius: width * 0.07,
      backgroundColor: '#633B48',
      marginRight: width * 0.01,
      marginLeft: width * 0.012,  
      marginTop: width * 0.012,   
      marginBottom: width * 0.012, 
      padding: width * 0.01,
    },
    voice_search_container: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      borderRadius: width * 0.06,
      padding: width * 0.025,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.005 },
      shadowOpacity: 0.3,
      shadowRadius: width * 0.02,
      elevation: 5,
    },
    translation_label_container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: height * 0.005,
      alignItems: 'center',
      marginBottom: width * 0.02
    },
    translation_label: {
      fontSize: width * 0.035,
      color: '#A46478',
    },
    dropdown_container: {
      flexDirection: 'row',
      backgroundColor: '#D33867',
      justifyContent: 'space-between', 
      alignItems: 'center',
      borderRadius: width * 0.04,
      width: width * 0.4,
    },
    dropdown: {
      position: 'absolute',
      top: height * 0.15,
      right: width * 0.04,
      backgroundColor: colorScheme === 'dark'? Colors.dark.secondaryBackground :'#D33867',
      width: width * 0.4,
      borderRadius: width * 0.02,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.003 },
      shadowOpacity: 0.2,
      shadowRadius: width * 0.02,
      elevation: 3,
      zIndex: 10,
    },
    dropdown_item: {
      padding: width * 0.025,
      borderBottomWidth: 1,
      borderBottomColor: '#ddd',
      backgroundColor: colorScheme === 'dark'? '#AF5875' :'#F6F1F1',
    },
    dropdown_text: {
      color: colorScheme === 'dark'? 'white' : '#845564',
      fontWeight: 'bold',
      fontSize: width * 0.035,
    },
    favorites_container: {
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
      overflow: 'hidden', 
    },
    translation_list_container: {
      flex: 1,
      marginTop: height * 0.005,
    },
    item_separator: {
      backgroundColor: '#A7A7A7',
      width: '100%',
      height: 1,
    },
    translation_item: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      padding: width * 0.025,
    },
    translation_row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
    },
    translation_type: {
      color: colorScheme === 'dark' ? '#C0C0C0' : '#A7A7A7',
      fontSize: width * 0.03,
    },
    translation_from: {
      fontSize: width * 0.045,
      fontWeight: 'bold',
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      color: colorScheme === 'dark' ? Colors.dark.text : Colors.light.text,
    },
    translation_to: {
      fontSize: width * 0.045,
      fontWeight: 'bold',
      color: '#C91B4F',
    },
    translation_date: {
      position: 'absolute',
      bottom: width * 0.02,
      right: width * 0.02,
      fontSize: width * 0.03,
      color: '#888', 
    },
    voicePopup: {
      position: 'absolute',
      top: '10%',
      left: '5%',
      right: '5%',
      height: height * 0.27,
      backgroundColor: '#633B48',
      borderWidth: 1,
      borderColor: '#633B48',
      borderRadius: width * 0.03,
      padding: width * 0.05,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.003 },
      shadowOpacity: 0.25,
      shadowRadius: width * 0.04,
      elevation: 5,
      zIndex: 999,
      alignItems: 'center',
    },
    voicePopupTitle: {
      fontSize: width * 0.05,
      fontWeight: '600',
      color: '#F7DFDF',
      marginBottom: width * 0.025,
    },
    listeningText: {
      fontSize: width * 0.04,
      fontWeight: '500',
      color: '#A7A7A7',
      marginTop: width * 0.025,
    },
    micWrapper: {
      width: width * 0.15,
      height: width * 0.15,
      backgroundColor: 'white',
      borderRadius: width * 0.075,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height * 0.002 },
      shadowOpacity: 0.25,
      shadowRadius: width * 0.02,
      elevation: 5,
      marginTop: width * 0.05,
    },
    closeButton: {
      position: 'absolute',
      top: width * 0.025,
      right: width * 0.025,
      width: width * 0.08,
      height: width * 0.08,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
}
