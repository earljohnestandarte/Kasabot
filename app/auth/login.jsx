import React, { useContext, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Keyboard, TouchableWithoutFeedback } from 'react-native';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Image,
} from 'react-native';
import { ThemeContext } from '@/context/ThemeContext';
import { Colors } from '@/constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/services/firebaseConfig';
import { useRouter, Link } from 'expo-router';

export default function LoginScreen() {
  const { colorScheme } = useContext(ThemeContext);
  const { width, height } = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const styles = createStyles(width, height, colorScheme);

  const router = useRouter();

  const handleLogin = async () => {
  if (!email || !password) {
    alert('Please enter both email and password');
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert('Logged in succesfully!')
    router.push('/home');
  } catch (error) {
    if (error.code === 'auth/invalid-email') {
      alert('Invalid email format');
    } else if (error.code === 'auth/user-not-found') {
      alert('No user found with this email');
    } else if (error.code === 'auth/wrong-password') {
      alert('Incorrect password');
    } else {
      alert('Login failed: ' + error.message);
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
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
            >
              <View style={styles.centeredContent}>
                <View style={styles.overlay}>
                  <View style={styles.headerContainer}>
                    <Image
                      source={require('@/assets/images/kasabot-lettering.png')}
                      style={styles.headerImage}
                      resizeMode="contain"
                    />
                  </View>
                  <View style={styles.imageContainer}>
                    <Image
                      source={require('@/assets/images/kasabot-wave.png')}
                      style={styles.image}
                    />
                  </View>
                  <View style={styles.welcomeContainer}>
                    <Text style={styles.hello}>Hello.</Text>
                    <Text style={styles.welcome}>Welcome back!</Text>
                  </View>
                  <View style={styles.loginCard}>
                    <Text style={styles.title}>Enter to your account</Text>
                    <TextInput
                      placeholder="Email"
                      placeholderTextColor={colorScheme === 'dark' ? '#aaa' : '#888'}
                      style={styles.input}
                      keyboardType="email-address"
                      value={email}
                      onChangeText={setEmail}
                    />

                    <TextInput
                      placeholder="Enter your password..."
                      placeholderTextColor={colorScheme === 'dark' ? '#aaa' : '#888'}
                      secureTextEntry
                      style={styles.input}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TouchableOpacity style={styles.forgotPassword}>
                        <Text style={styles.forgotText}>Forgot the password?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.loginButton}
                      onPress={handleLogin}
                    >
                      <Text style={styles.loginText}>Login</Text>
                    </TouchableOpacity>


                    <Text style={styles.signupText}>
                      Don’t have an account?{' '}
                      <Link href="/auth/signup" style={styles.signupLink}>Sign Up</Link>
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
      flexDirection: 'column',
    },
    headerContainer: {
      alignItems: 'center',
      marginBottom: width * 0.06,
    },
    headerImage: {
      width: width * 0.5,
      height: width * 0.4,
      marginBottom: 10,
    },
    centeredContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    imageContainer: {
      alignItems: 'center',
      marginTop: -width * 0.6,                
    },
    image: {
      width: width * 0.85,
      height: width * 0.85,
      marginTop: width * 0.36,
      marginLeft: width * 0.3,
      resizeMode: 'contain',
    },
    overlay: {
      flex: 1,
      padding: width * 0.05,
      width: '100%'
    },
    welcomeContainer: {
      position: 'absolute',
      top: width * 0.87, 
      left: width * 0.07,
      zIndex: 3,
    },
    hello: {
      fontSize: width * 0.08,
      fontWeight: 'bold',
      color: colorScheme === 'dark' ?  '#fff' : '#ec4f8d',
    },
    welcome: {
      fontSize: width * 0.05,
      color: colorScheme === 'dark' ?  '#fff' : '#ec4f8d',
    },
    loginCard: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      borderRadius: 30,
      padding: width * 0.06,
      marginTop: -width * 0.07,  
      ...shadowStyle
    },
    title: {
      fontSize: width * 0.045,
      fontWeight: '600',
      marginBottom: 20,
      textAlign: 'center',
      color: colorScheme === 'dark' ? 'white' : 'black',
    },
    input: {
      backgroundColor: '#f2f2f2',
      borderRadius: 10,
      padding: width * 0.035,
      marginBottom: 15,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : 'white',
      color: colorScheme === 'dark' ? 'white' : 'black',
      borderWidth: 1,
      borderColor: colorScheme === 'dark' ? '#a7a7a7' : '#e2e2e9',
      ...shadowStyle
    },
    forgotPassword: {
      alignItems: 'flex-end',
      marginBottom: 20,
    },
    forgotText: {
      color: '#999',
    },
    loginButton: {
      backgroundColor: '#ec4f8d',
      borderRadius: 10,
      paddingVertical: width * 0.04,
      alignItems: 'center',
      marginBottom: 20,
      ...shadowStyle
    },
    loginText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: width * 0.04,
    },
    signupText: {
      textAlign: 'center',
      color: '#999',
    },
    signupLink: {
      color: '#ec4f8d',
      fontWeight: 'bold',
    },
  });
}
