import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  Pressable,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [ipAddress, setIpAddress] = useState('');

  useEffect(() => {
    const loadApi = async () => {
      const savedApi = await AsyncStorage.getItem('api_url');
      if (savedApi) {
        setApiUrl(savedApi);
      } else {
        const defaultApi = 'http://192.168.2.1/PETANI_API/api';
        await AsyncStorage.setItem('api_url', defaultApi);
        setApiUrl(defaultApi);
      }
    };
    loadApi();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Login Gagal', 'Email dan Password wajib diisi');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (result.status) {
        const user = result.user;
        await AsyncStorage.setItem('user_id', user.id.toString());
        await AsyncStorage.setItem('role', user.role);

        if (user.role === 'admin') {
          navigation.navigate('AdminMenu');
        } else if (user.role === 'petani') {
          navigation.navigate('PetaniMenu');
        } else if (user.role === 'user') {
          navigation.navigate('UserMenu');
        } else {
          Alert.alert('Login Gagal', 'Peran tidak dikenali');
        }
      } else {
        Alert.alert('Login Gagal', result.message || 'Email atau password salah');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Login Error', 'Gagal terhubung ke server');
    }
  };

  const simpanApi = async () => {
  if (!ipAddress || ipAddress.trim() === '') {
    Alert.alert('IP kosong', 'Masukkan alamat IP terlebih dahulu');
    return;
  }

  const trimmedIp = ipAddress.trim();

  if (
    !trimmedIp.startsWith('192.') &&
    !trimmedIp.startsWith('10.') &&
    !trimmedIp.startsWith('localhost')
  ) {
    Alert.alert('IP tidak valid', 'Gunakan IP lokal seperti 192.x.x.x, 10.x.x.x, atau localhost');
    return;
  }

  const newUrl = `http://${trimmedIp}/PETANI_API/api`;

  try {
    await AsyncStorage.setItem('api_url', newUrl);
    setApiUrl(newUrl);
    Alert.alert('Sukses', `API disimpan: ${newUrl}`);
    setModalVisible(false);
  } catch (err) {
    console.log('[Simpan API] Error saat menyimpan URL:', err);
    Alert.alert('Gagal menyimpan', err.message || 'Terjadi kesalahan saat menyimpan URL');
  }
};

const cobaKoneksi = async () => {
  if (!ipAddress || ipAddress.trim() === '') {
    Alert.alert('IP kosong', 'Masukkan alamat IP terlebih dahulu');
    return;
  }

  const trimmedIp = ipAddress.trim();
  const testUrl = `http://${trimmedIp}/PETANI_API/api/test`;

  try {
    const response = await fetch(testUrl);
    const result = await response.json();

    console.log('[Tes Koneksi] Response status:', response.status);
    console.log('[Tes Koneksi] Response JSON:', result);

    if (response.ok && result.status) {
      Alert.alert('Berhasil', 'Berhasil terhubung ke API');
    } else {
      Alert.alert('Gagal', 'API merespons tapi status tidak valid');
    }
  } catch (err) {
    console.log('[Tes Koneksi] Gagal fetch ke URL:', testUrl);
    console.log('[Tes Koneksi] Error:', err);
    Alert.alert('Gagal Terhubung', err.message || 'Cek kembali IP dan koneksi jaringan');
  }
};


  return (
    <View style={styles.container}>
      {/* Icon Setting */}
      <TouchableOpacity style={styles.iconButton} onPress={() => setModalVisible(true)}>
        <Icon name="cog-outline" size={28} color="#555" />
      </TouchableOpacity>

   

      <Text style={styles.title}>Selamat Datang</Text>
      <Text style={styles.subtitle}>GIS Lokasi Petani</Text>
      <Image
        source={require('../image/BG.jpeg')} // Ganti path jika perlu
        style={styles.logo}
      />

      <TextInput
        placeholder="Email"
        keyboardType="email-address"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.buttonPrimary} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.buttonSecondary}
        onPress={() => navigation.navigate('Register')}
      >
        <Text style={styles.buttonSecondaryText}>Belum punya akun? Daftar</Text>
      </TouchableOpacity>

      {/* Modal IP Setting */}
      <Modal transparent={true} visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Setel IP API</Text>

            <TextInput
              placeholder="Contoh: 192.168.2.1"
              keyboardType="numeric"
              value={ipAddress}
              onChangeText={setIpAddress}
              style={styles.input}
            />

            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.buttonPrimary} onPress={simpanApi}>
                <Text style={styles.buttonText}>Simpan</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.buttonSecondary} onPress={cobaKoneksi}>
                <Text style={styles.buttonSecondaryText}>Coba Koneksi</Text>
              </TouchableOpacity>
            </View>

            <Pressable onPress={() => setModalVisible(false)}>
              <Text style={styles.closeText}>Tutup</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  iconButton: {
    position: 'absolute',
    top: 50,
    right: 20,
  },
 logo: {
  width: 150,
  height: 150,
  borderRadius: 75, // setengah dari width/height
  alignSelf: 'center',
  marginBottom: 20,
  borderWidth: 2, // opsional, kalau ingin ada garis tepi
  borderColor: '#ccc', // warna garis tepi (opsional)
  overflow: 'hidden', // memastikan gambar tidak keluar dari batas lingkaran
},

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#555',
  },
  input: {
    borderWidth: 1,
    borderColor: '#aaa',
    padding: 10,
    marginBottom: 15,
    borderRadius: 8,
  },
  buttonPrimary: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  buttonSecondary: {
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  buttonSecondaryText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#00000099',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    width: '80%',
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  closeText: {
    textAlign: 'center',
    color: 'red',
    marginTop: 15,
  },
});
