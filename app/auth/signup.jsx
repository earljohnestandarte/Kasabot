import React, { useContext, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Keyboard, TouchableWithoutFeedback } from 'react-native';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Google from 'expo-auth-session/providers/google';
import { signInWithCredential, GoogleAuthProvider, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '@/firebaseConfig';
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

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: 'YOUR_GOOGLE_CLIENT_ID',
  });

  React.useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential)
        .then(() => router.push('/home'))
        .catch(error => alert(error.message));
    }
  }, [response]);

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
    await updateProfile(userCredential.user, {
      displayName: username,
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
            <View style={styles.centeredContent}>
              <View style={styles.overlay}>
                <View style={styles.welcomeContainer}>
                  <Text style={styles.hello}>Create Account</Text>
                  <Text style={styles.welcome}>Sign up to get started</Text>
                </View>
                <View style={styles.loginCard}>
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
                  <TouchableOpacity style={styles.loginButton} onPress={handleSignUp}>
                    <Text style={styles.loginText}>Sign Up</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.googleButton} onPress={() => promptAsync()}>
                    <Text style={styles.googleText}>Sign up with Google</Text>
                  </TouchableOpacity>
                  <Text style={styles.signupText}>
                    Already have an account?{' '}
                    <Text style={styles.signupLink} onPress={() => router.push('/login')}>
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
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : Colors.light.background,
    },
    centeredContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    overlay: {
      flex: 1,
      padding: width * 0.05,
      width: '100%',
    },
    welcomeContainer: {
      marginBottom: width * 0.05,
    },
    hello: {
      fontSize: width * 0.08,
      fontWeight: 'bold',
      color: colorScheme === 'dark' ? '#fff' : '#ec4f8d',
    },
    welcome: {
      fontSize: width * 0.05,
      color: colorScheme === 'dark' ? '#fff' : '#ec4f8d',
    },
    loginCard: {
      backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
      borderRadius: 30,
      padding: width * 0.06,
    },
    input: {
      borderRadius: 10,
      padding: width * 0.035,
      marginBottom: 15,
      backgroundColor: colorScheme === 'dark' ? Colors.dark.background : 'white',
      color: colorScheme === 'dark' ? 'white' : 'black',
      borderWidth: 1,
      borderColor: colorScheme === 'dark' ? '#a7a7a7' : '#e2e2e9',
    },
    loginButton: {
      backgroundColor: '#ec4f8d',
      borderRadius: 10,
      paddingVertical: width * 0.04,
      alignItems: 'center',
      marginBottom: 10,
    },
    loginText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: width * 0.04,
    },
    googleButton: {
      backgroundColor: '#4285F4',
      borderRadius: 10,
      paddingVertical: width * 0.04,
      alignItems: 'center',
      marginBottom: 20,
    },
    googleText: {
      color: 'white',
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
