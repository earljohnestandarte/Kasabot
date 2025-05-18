import React, { useContext, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Keyboard, TouchableWithoutFeedback, View, Text, TextInput, TouchableOpacity, StyleSheet, useWindowDimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth } from '@/services/firebaseConfig';
import { ThemeContext } from '@/context/ThemeContext';
import { Colors } from '@/constants/Colors';


export default function SignUpScreen() {
  const { colorScheme } = useContext(ThemeContext);
  const { width, height } = useWindowDimensions();
  const styles = createStyles(width, height, colorScheme);
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const db = getFirestore();


  const handleSignUp = async () => {
    if (!username || !email || !password || !confirmPassword) {
      alert('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: username });

      // Create user document in Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        username: username,
        email: email,
        createdAt: serverTimestamp(),
      });

      alert('Account created!');
      router.push('/home');
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        alert('Email already in use');
      } else if (error.code === 'auth/invalid-email') {
        alert('Invalid email');
      } else if (error.code === 'auth/weak-password') {
        alert('Password should be at least 6 characters');
      } else {
        alert(error.message);
      }
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            <View style={styles.centeredWrapper}>
              <View style={styles.innerContainer}>
                <View style={styles.headerContainer}>
                  <Image
                    source={require('@/assets/images/kasabot-head.png')}
                    style={styles.headerImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.title}>Welcome Onboard!</Text>
                  <Text style={styles.subtitle}>Create an account to save your progress and continue learning.</Text>
                </View>

                <View style={styles.formCard}>
                  <TextInput
                    placeholder="Username"
                    value={username}
                    onChangeText={setUsername}
                    placeholderTextColor={colorScheme === 'dark' ? '#aaa' : '#888'}
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    placeholderTextColor={colorScheme === 'dark' ? '#aaa' : '#888'}
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholderTextColor={colorScheme === 'dark' ? '#aaa' : '#888'}
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    placeholderTextColor={colorScheme === 'dark' ? '#aaa' : '#888'}
                    style={styles.input}
                  />
                  <TouchableOpacity style={styles.signUpButton} onPress={handleSignUp}>
                    <Text style={styles.signUpButtonText}>Sign Up</Text>
                  </TouchableOpacity>
                  <Text style={styles.footerText}>
                    Already have an account?{' '}
                    <Text style={styles.linkText} onPress={() => router.push('/auth/login')}>
                      Log In
                    </Text>
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(width, height, colorScheme) {
  const shadowStyle = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5, // Android
};

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : Colors.light.background,
    },
    centeredWrapper: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    innerContainer: {
      flex: 1,
      padding: width * 0.05,
      width: '100%',
      paddingHorizontal: width * 0.05,
    },
    headerContainer: {
      alignItems: 'center',
      marginBottom: width * 0.05,
    },
    headerImage: {
      width: width * 0.8,
      height: width * 0.4,
      marginBottom: 10,
    },
    title: {
      fontSize: width * 0.08,
      fontWeight: 'bold',
      color: colorScheme === 'dark' ? '#fff' : '#ec4f8d',
    },
    subtitle: {
      fontSize: width * 0.04,
      fontWeight: '400',
      textAlign: 'center',
      color: colorScheme === 'dark' ? '#fff' : '#ec4f8d',
    },
    formCard: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      borderRadius: 30,
      padding: width * 0.06,
      alignSelf: 'center',
      width: '100%',
      ...shadowStyle
    },
    input: {
      borderRadius: 10,
      padding: width * 0.035,
      marginBottom: 15,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : 'white',
      color: colorScheme === 'dark' ? 'white' : 'black',
      borderWidth: 1,
      borderColor: colorScheme === 'dark' ? '#a7a7a7' : '#e2e2e9',
      ...shadowStyle
    },
    signUpButton: {
      backgroundColor: '#ec4f8d',
      borderRadius: 10,
      paddingVertical: width * 0.04,
      alignItems: 'center',
      marginBottom: 10,
      ...shadowStyle
    },
    signUpButtonText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: width * 0.04,
    },
    footerText: {
      textAlign: 'center',
      color: '#999',
    },
    linkText: {
      color: '#ec4f8d',
      fontWeight: 'bold',
    },
  });
}
