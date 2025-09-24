import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RegisterScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('petani');
  const [password, setPassword] = useState('');
  const [repassword, setRepassword] = useState('');

  const [namaLengkap, setNamaLengkap] = useState('');
  const [alamat, setAlamat] = useState('');
  const [noTelepon, setNoTelepon] = useState('');

 


   const [apiUrl, setApiUrl] = useState('');

  useEffect(() => {
    const loadApiUrl = async () => {
      const url = await AsyncStorage.getItem('api_url');
      if (url) setApiUrl(url);
    };
    loadApiUrl();
  }, []);

const handleRegister = async () => {
  if (!apiUrl) {
    Alert.alert('Error', 'API belum siap. Coba lagi sebentar.');
    return;
  }

  if (!username || !email || !password || !repassword) {
    Alert.alert('Pendaftaran Gagal', 'Semua field wajib diisi!');
    return;
  }

  if (password !== repassword) {
    Alert.alert('Pendaftaran Gagal', 'Password tidak cocok');
    return;
  }

  if (role === 'petani' && (!namaLengkap || !alamat || !noTelepon)) {
    Alert.alert('Pendaftaran Gagal', 'Lengkapi data petani!');
    return;
  }

  try {
    console.log('Register to:', `${apiUrl}/register`);

    const response = await fetch(`${apiUrl}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        email,
        password,
        role,
        nama_lengkap: namaLengkap,
        alamat,
        no_telepon: noTelepon,
      }),
    });

    const result = await response.json();

    if (result.status) {
      Alert.alert('Pendaftaran Berhasil', 'Silakan menunggu atau coba login');
      navigation.navigate('Login');
    } else {
      Alert.alert('Gagal', result.message || 'Terjadi kesalahan');
    }
  } catch (error) {
    console.error('Gagal konek:', error);
    Alert.alert('Error', 'Gagal terhubung ke server');
  }
};

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Daftar Akun</Text>

      <TextInput
        placeholder="Username"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />

      <Text style={styles.label}>Pilih Role:</Text>
      <View style={styles.radioContainer}>
        <TouchableOpacity
          style={styles.radioOption}
          onPress={() => setRole('petani')}
        >
          <View style={styles.radioCircle}>
            {role === 'petani' && <View style={styles.radioDot} />}
          </View>
          <Text style={styles.radioText}>Petani</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.radioOption}
          onPress={() => setRole('user')}
        >
          <View style={styles.radioCircle}>
            {role === 'user' && <View style={styles.radioDot} />}
          </View>
          <Text style={styles.radioText}>User</Text>
        </TouchableOpacity>
      </View>

      {/* Hanya muncul jika role == 'petani' */}
      {role === 'petani' && (
        <>
          <TextInput
            placeholder="Nama Lengkap"
            style={styles.input}
            value={namaLengkap}
            onChangeText={setNamaLengkap}
          />
          <TextInput
            placeholder="Alamat"
            style={styles.input}
            value={alamat}
            onChangeText={setAlamat}
          />
          <TextInput
            placeholder="Nomor Telepon"
            style={styles.input}
            value={noTelepon}
            onChangeText={setNoTelepon}
            keyboardType="phone-pad"
          />
        </>
      )}

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        placeholder="Ulangi Password"
        secureTextEntry
        style={styles.input}
        value={repassword}
        onChangeText={setRepassword}
      />

      <TouchableOpacity style={styles.buttonPrimary} onPress={handleRegister}>
        <Text style={styles.buttonText}>Daftar</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.buttonSecondary}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.buttonSecondaryText}>Sudah punya akun? Login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#F1F8E9',
    flexGrow: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#3E2723',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    padding: 14,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
    color: '#4E342E',
    fontWeight: '600',
  },
  radioContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  radioDot: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
  },
  radioText: {
    fontSize: 14,
    color: '#333',
  },
  buttonPrimary: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 16,
    alignItems: 'center',
    elevation: 2,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonSecondary: {
    backgroundColor: '#C8E6C9',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonSecondaryText: {
    color: '#2E7D32',
    fontWeight: '600',
  },
});
