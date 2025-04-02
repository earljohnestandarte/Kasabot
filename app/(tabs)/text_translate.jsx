import { useContext, useState, useEffect } from 'react';
import { Pressable, StyleSheet, Text, TextInput} from 'react-native';
import React from 'react';
import { ThemeContext } from '@/context/ThemeContext';
import { ThemedView } from '@/components/ThemedView';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import AntDesign from '@expo/vector-icons/AntDesign';
import { recent_translations } from '@/data/data';
import Animated, { LinearTransition } from 'react-native-reanimated';

const TextTranslate = () => {
    const { colorScheme, setColorScheme, theme } = useContext(ThemeContext);
    const [isResult, setIsResult] = useState(true);
    const [text, setText] = useState('');
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    
    const [translations, setTranslations] = useState([]);

    useEffect(() => {
        setTranslations([...recent_translations].sort((a, b) => b.id - a.id));
    }, []);

    const toggleLanguage = () => {
        setSelectedLanguage((prevLang) => (prevLang === 'Bisaya' ? 'English' : 'Bisaya'));
    };

    const styles = createStyleSheet(theme, colorScheme);

    const renderItem = ({ item }) => (
        <ThemedView style={styles.recent_item}>
            <Text style={styles.recent_translation_type}>{item.translationType}</Text>
            <ThemedView style={styles.recent_item_row}>
            <Text style={styles.recent_from}>{item.from}</Text>
                <Pressable>
                    <AntDesign name="star" size={20} color={item.isFavorite === true ? '#E8B931' : 'gray'} />
                </Pressable>
            </ThemedView>
            <Text style={styles.recent_to}>{item.to}</Text>
        </ThemedView>
    );

    return (
        <ThemedView style={styles.container}>
            <ThemedView style={styles.toggle_translations_container}>
            <ThemedView style={styles.language_container}>
                <Text style={styles.language}>{selectedLanguage}</Text>
            </ThemedView>
            <Pressable 
            onPress={toggleLanguage} 
            style={({ pressed }) => [
                styles.toggle_button_container, 
                { opacity: pressed ? 0.7 : 1 }
            ]}
            android_ripple={{ color: 'rgba(255, 255, 255, 0.5)' }}
            >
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
                        multiline={true}
                        numberOfLines={5} 
                        scrollEnabled={true} 
                        onChangeText={setText}
                    />
                </ThemedView>
            </ThemedView>

            <ThemedView style={styles.translation_container}>
                <ThemedView style={styles.translation_label_container}>
                    <Text style={styles.translation_label}>{selectedLanguage === 'Bisaya' ? 'English' : 'Bisaya'}</Text>
                </ThemedView>
                <ThemedView style={styles.translation_input_container}>
                    <Text style={[styles.translation_input, isResult && styles.translation_input_result]}>
                        {text}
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
                    ItemSeparatorComponent={() => <ThemedView style={{backgroundColor:'#A7A7A7', width:'100%', height: 1}}></ThemedView>}
                />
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
        toggle_translations_container: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            padding: 20,
            gap: 15,
            marginTop: 10
        },
        language_container: {
            backgroundColor: 'white',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 10,
            width: 120,
            borderRadius: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
        },
        toggle_button_container: {
            justifyContent: 'center',
            alignItems: 'center',
            padding: 10,
            backgroundColor: '#E66089',
            borderRadius: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
        },
        language: {
            fontSize: 19,
            fontWeight: 'medium',
            color: '#606060',
        },
        translation_container: {
            flexDirection: 'column',
            padding: 10,
            backgroundColor: 'white',
            width: '100%',
            height: 154,
            borderRadius: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
            marginBottom: 10,
        },
        translation_label_container: {
            backgroundColor: 'white',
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
            fontSize: 16,
            height: 100,
            textAlignVertical: 'top',
            backgroundColor: 'white',
            fontSize: 20,
            color: '#C91B4F',
        },
        recents_container: {
            flexDirection: 'column',
            width: '100%',
            flex: 1,
            borderRadius: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
            backgroundColor: 'white' 
        },
        translation_input_result: {
            color: '#606060',
            fontWeight: 'semibold',
        },
        recents_label_container: {
            flexDirection: 'row',
            marginBottom: 10,
            width: '100%'
        },
        recents_label: {
            color: '#C91B4F',
        },
        recent_item: {
            backgroundColor: '#',
            padding: 10,
            marginBottom: 1,
            borderRadius: 5,
        },
        recent_item_row:{
            flexDirection: 'row',
            backgroundColor: 'white', 
            justifyContent:'space-between'
        },
        recent_translation_type: {
            color: '#606060',
            fontSize: 11
        },
        recent_from: {
            fontSize: 18,
            fontWeight: 'bold',
            color: '#000000',
        },
        recent_to: {
            fontSize: 18,
            fontWeight: 'bold',
            color: '#C91B4F',
        },
    });
}

export default TextTranslate;
