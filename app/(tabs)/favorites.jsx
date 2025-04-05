import { View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { useState, useEffect, useContext } from 'react';
import { ThemeContext } from '@/context/ThemeContext';
import { ThemedView } from '@/components/ThemedView';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import Animated, { LinearTransition, FadeIn, FadeOut, ZoomIn, ZoomOut, useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { recent_translations } from '@/data/data';

const favorites = () => {
  const { colorScheme, theme } = useContext(ThemeContext);

  const [searchText, setSearchText] = useState('');
  const [filteredResults, setFilteredResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isVoiceSearchPopupVisible, setVoiceSearchPopupVisible] = useState(false);


  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [dateRange, setDateRange] = useState('Previous 7 Days');
  const dateRanges = ['Today', 'Previous 7 Days', 'Previous 30 Days', 'This Year', 'All Time'];

  const styles = createStyleSheet(theme, colorScheme);

  const handleSearch = () => {
    const results = favorite_translations.filter(item =>
      item.from.toLowerCase().includes(searchText.toLowerCase()) ||
      item.to.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredResults(results);
    setIsSearching(true);
  };
  
  const filterByDateRange = (range) => {
    const currentDate = new Date();
    let filteredTranslations = recent_translations.filter(item => item.isFavorite);

    switch (range) {
      case 'Today':
        filteredTranslations = filteredTranslations.filter(item => {
          const translationDate = new Date(item.date);
          return translationDate.toDateString() === currentDate.toDateString();
        });
        break;
      case 'Previous 7 Days':
        filteredTranslations = filteredTranslations.filter(item => {
          const translationDate = new Date(item.date);
          const diffTime = Math.abs(currentDate - translationDate);
          return diffTime <= (7 * 24 * 60 * 60 * 1000); 
        });
        break;
      case 'Previous 30 Days':
        filteredTranslations = filteredTranslations.filter(item => {
          const translationDate = new Date(item.date);
          const diffTime = Math.abs(currentDate - translationDate);
          return diffTime <= (30 * 24 * 60 * 60 * 1000); 
        });
        break;
      case 'This Year':
        filteredTranslations = filteredTranslations.filter(item => {
          const translationDate = new Date(item.date);
          return translationDate.getFullYear() === currentDate.getFullYear();
        });
        break;
      case 'All Time':
        break;
      default:
        break;
    }

    return filteredTranslations;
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


  // Get the filtered favorite translations based on the selected date range
  const favorite_translations = filterByDateRange(dateRange);

  const renderItem = ({ item }) => (
    <ThemedView style={styles.translation_item}>
      <Text style={styles.translation_type}>{item.translationType}</Text>

      <ThemedView style={styles.translation_row}>
        <Text style={styles.translation_from}>{item.from}</Text>
        <Pressable>
          <AntDesign name="star" size={20} color={item.isFavorite ? '#E8B931' : 'gray'} />
        </Pressable>
      </ThemedView>

      <Text style={styles.translation_to}>{item.to}</Text>
      <Text style={styles.translation_date}>{new Date(item.date).toLocaleDateString()}</Text>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>

      <ThemedView style={styles.search_container}>
        <ThemedView style={styles.text_search_container}>
          <TextInput 
            placeholder='Search favorite translations'
            placeholderTextColor={theme.textSecondary}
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
              color={'#633B48'} 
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
        </ThemedView>
      </ThemedView>

    </ThemedView>
  );
};

export default favorites;

function createStyleSheet(theme, colorScheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      justifyContent: 'center',
      backgroundColor: theme.background,
    },
    search_container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      width: '100%',
      marginTop: 15,
      height: 50,
    },
    text_search_container: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: 'white',
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'space-between', 
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
      gap: 6,
    },
    text_input: {
      fontSize: 16,
      color: theme.text,
      marginLeft: 10,
      flexShrink: 1,
      maxWidth: '85%', 
    },
    search_button_container: {
      justifyContent: 'center',
      alignItems: 'center', 
      width: 35, 
      height: 35, 
      borderRadius: 25, 
      backgroundColor: '#633B48',
      marginRight: 5
    },
    voice_search_container: {
      backgroundColor: 'white',
      borderRadius: 24,
      padding: 10,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
    },
    translation_label_container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 5,
      alignItems: 'center'
    },
    translation_label: {
      fontSize: 13,
      color: '#A46478'
    },
    dropdown_container: {
      flexDirection: 'row',
      backgroundColor: '#D33867',
      justifyContent: 'space-between', 
      alignItems: 'center',
      borderRadius: 15,
      width: 150,  
    },
    dropdown: {
      position: 'absolute',
      top: 120, 
      right: 15,  
      backgroundColor: 'white',
      width: 150,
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
      backgroundColor: '#F6F1F1',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      elevation: 3,
    },
    dropdown_text: {
      color: '#845564',
      fontWeight: 'bold',
    },
    favorites_container: {
      flexDirection: 'column',
      width: '100%',
      flex: 1,
      borderRadius: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 5,
      backgroundColor: 'white',
      overflow: 'hidden', 
    },    
    translation_list_container: {
      flex: 1,
      marginTop: 5,
    },
    item_separator: {
      backgroundColor: '#A7A7A7',
      width: '100%',
      height: 1,
    },
    translation_item: {
      backgroundColor: 'white',
      padding: 10,
    },
    translation_row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: 'white'
    },
    translation_type: {
      color: '#606060',
      fontSize: 11,
    },
    translation_from: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#000000',
    },
    translation_to: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#C91B4F',
    },
    translation_date: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      fontSize: 12,
      color: '#888', 
    },
    voicePopup: {
      position: 'absolute',
      top: '10%',
      left: '5%',
      right: '5%',
      width: '100%',
      height: 218,
      backgroundColor: '#633B48',
      borderWidth: 1,
      borderColor: '#633B48',
      borderRadius: 7,
      borderRadius: 12,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 14,
      elevation: 5,
      zIndex: 999,
      alignItems: 'center',
    },
    
    voicePopupTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#F7DFDF',
      marginBottom: 10,
    },
    
    listeningText: {
      fontSize: 16,
      fontWeight: '500',
      color: '#A7A7A7',
      marginTop: 10,
    },
    
    micWrapper: {
      width: 60,
      height: 60,
      backgroundColor: 'white',
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
      marginTop: 20,
    },
    
    closeButton: {
      position: 'absolute',
      top: 10,
      right: 10,
      width: 30,
      height: 30,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
}
