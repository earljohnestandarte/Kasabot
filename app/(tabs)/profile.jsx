import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { auth } from '@/services/firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useNavigation } from '@react-navigation/native'; // assuming React Navigation

const ProfileScreen = () => {
  const { width } = useWindowDimensions();
  const [userData, setUserData] = useState({ name: '', email: '' });
  const navigation = useNavigation(); // Hook to navigate

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const name = user.displayName || 'No Name';
        const email = user.email;
        setUserData({ name, email });
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.reset({
        index: 0,
        routes: [{ name: 'auth/login' }], // make sure "Login" exists in your navigator
      });
    } catch (error) {
      Alert.alert('Logout Failed', error.message);
    }
  };

  const profileImage = 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png';

  const menuItems = [
    'Account',
    'Display',
    'Email settings',
    "What’s New",
    'FAQ',
    'Terms of Service',
    'Privacy Policy',
  ];

  const styles = createStyles(width);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Profile</Text>

      <View style={styles.profileBox}>
        <View style={styles.editContainer}>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editText}>Edit Profile</Text>
            <MaterialIcons name="edit" size={16} color="#e11d48" />
          </TouchableOpacity>
        </View>

        <View style={styles.profileContent}>
          <Image source={{ uri: profileImage }} style={styles.avatar} />
          <Text style={styles.name}>{userData.name}</Text>
          <Text style={styles.email}>{userData.email}</Text>
        </View>

        <View style={styles.menuList}>
          {menuItems.map((item, index) => (
            <TouchableOpacity key={index}>
              <Text style={styles.menuItem}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// Responsive styles based on device width
const createStyles = (width) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#ffe4e6',
      padding: width * 0.04,
    },
    header: {
      fontSize: width * 0.06,
      fontWeight: 'bold',
      color: '#be123c',
      marginBottom: width * 0.07,
      marginTop: width * 0.15,
    },
    profileBox: {
      backgroundColor: '#ffffff',
      borderWidth: 0.5,
      borderRadius: 12,
      padding: width * 0.04,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 5,
    },
    editContainer: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    editButton: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    editText: {
      color: '#e11d48',
      fontWeight: '600',
      marginRight: 4,
      fontSize: width * 0.035,
    },
    profileContent: {
      alignItems: 'center',
      marginVertical: width * 0.04,
    },
    avatar: {
      width: width * 0.24,
      height: width * 0.24,
      borderRadius: width * 0.12,
      borderWidth: 2,
      borderColor: '#93c5fd',
    },
    name: {
      marginTop: 8,
      fontSize: width * 0.045,
      fontWeight: 'bold',
      color: '#1f2937',
    },
    email: {
      color: '#6b7280',
      fontSize: width * 0.035,
    },
    menuList: {
      marginTop: 8,
    },
    menuItem: {
      fontSize: width * 0.04,
      color: '#374151',
      paddingVertical: width * 0.025,
      borderBottomWidth: 1,
      borderBottomColor: '#e5e7eb',
    },
    logoutButton: {
      marginTop: width * 0.06,
      backgroundColor: '#78350f',
      paddingVertical: width * 0.025,
      borderRadius: 8,
      alignSelf: 'center',
      paddingHorizontal: width * 0.08,
      marginTop: width * 0.08
    },
    logoutText: {
      color: '#ffffff',
      fontWeight: '600',
      textAlign: 'center',
      fontSize: width * 0.04,
    },
  });

export default ProfileScreen;
