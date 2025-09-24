import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  Image,
  Linking,
  RefreshControl
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function UserScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [lokasiPetani, setLokasiPetani] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [komentarModalVisible, setKomentarModalVisible] = useState(false);
  const [komentarData, setKomentarData] = useState([]);
  const [selectedLokasi, setSelectedLokasi] = useState(null);
  const [userKomentar, setUserKomentar] = useState('');
  const [userId, setUserId] = useState(null);
  const [editingKomentarId, setEditingKomentarId] = useState(null);

  useEffect(() => {
    fetchLokasiPetani();
    loadUserId();
  }, []);

  const getApiUrl = async () => {
    let baseUrl = await AsyncStorage.getItem('api_url');
    if (!baseUrl) {
      baseUrl = 'http://192.168.2.1/PETANI_API/api'; // fallback default
    }
    return baseUrl;
  };

  const loadUserId = async () => {
    const id = await AsyncStorage.getItem('user_id');
    setUserId(parseInt(id));
  };

  const fetchLokasiPetani = async () => {
    try {
      const apiUrl = await getApiUrl();
      const response = await fetch(`${apiUrl}/semua_lokasi_get`);
      const json = await response.json();

      if (Array.isArray(json)) {
        setLokasiPetani(json);
      } else {
        console.warn('Format tidak sesuai:', json);
      }
    } catch (error) {
      console.log('Error saat fetch lokasi:', error);
    }
  };

  const handleLogout = () => {
    setMenuVisible(false);
    navigation.replace('Login');
  };

  const openMap = (koordinat) => {
    const [lat, lng] = koordinat.split(',').map(s => s.trim());
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url);
  };

  const filteredData = lokasiPetani.filter(item =>
    item.petani?.nama_lengkap.toLowerCase().includes(query.toLowerCase())
  );

  const bukaKomentarModal = async (lokasi) => {
    setSelectedLokasi(lokasi);
    setKomentarModalVisible(true);
    fetchKomentar(lokasi.id);
  };

  const kirimKomentar = async () => {
    if (!userId || !selectedLokasi || !selectedLokasi.id || !userKomentar.trim()) {
      alert('Mohon lengkapi komentar sebelum mengirim');
      return;
    }

    const isEditing = editingKomentarId !== null;
    const apiUrl = await getApiUrl();
    const url = isEditing
      ? `${apiUrl}/update_komentar/${editingKomentarId}`
      : `${apiUrl}/komentar`;

    const payload = isEditing
      ? { isi_komentar: userKomentar }
      : {
          user_id: userId,
          lokasi_id: selectedLokasi.id,
          isi_komentar: userKomentar,
        };

    try {
      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (json.status) {
        alert(isEditing ? 'Komentar berhasil diperbarui' : 'Komentar berhasil dikirim');
        setUserKomentar('');
        setEditingKomentarId(null);
        fetchKomentar(selectedLokasi.id); // ambil komentar ulang
      } else {
        alert(json.message || 'Gagal menyimpan komentar');
      }
    } catch (err) {
      console.error('Gagal kirim komentar:', err);
      alert('Terjadi kesalahan saat mengirim komentar');
    }
  };

  const fetchKomentar = async (lokasiId) => {
    try {
      const apiUrl = await getApiUrl();
      const res = await fetch(`${apiUrl}/komentar_lokasi_get/${lokasiId}`);
      const json = await res.json();

      if (json.status) {
        setKomentarData(json.komentar || []);
        const existing = json.komentar.find(k => k.user_id == userId);
        if (existing) {
          setUserKomentar(existing.isi_komentar);
          setEditingKomentarId(existing.id);
        } else {
          setUserKomentar('');
          setEditingKomentarId(null);
        }
      }
    } catch (err) {
      console.log('Gagal ambil komentar ulang:', err);
    }
  };





  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>GIS Lokasi Petani</Text>
        <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.userButton}>
          <Image source={require('../image/user.png')} style={styles.userImage} />
          <Text style={styles.username}>User</Text>
        </TouchableOpacity>
      </View>

      {/* Modal Menu */}
      <Modal
        transparent
        animationType="fade"
        visible={menuVisible}
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setMenuVisible(false)}>
          <View style={styles.menuBox}>
            <TouchableOpacity onPress={handleLogout} style={styles.menuItem}>
              <Icon name="logout" size={18} color="#388E3C" />
              <Text style={styles.menuText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* Input Pencarian */}
      <Text style={styles.title}>Cari Lokasi Petani</Text>
      <TextInput
        style={styles.input}
        placeholder="Cari nama petani..."
        value={query}
        onChangeText={setQuery}
      />

      {/* Daftar Lokasi */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const koordinat = `${item.latitude}, ${item.longitude}`;
          const imageSource = item.foto_lokasi
            ? { uri: `http://192.168.2.1/PETANI_API/uploads/lokasi/${item.foto_lokasi}` }
            : require('../image/default.jpeg');

          return (
            <View style={styles.card}>
              <Image source={imageSource} style={styles.image} />
              <Text style={styles.cardTitle}>{item.nama_lokasi}</Text>
              <Text style={styles.cardText}>Petani: {item.petani?.nama_lengkap || '-'}</Text>
              <Text style={styles.cardText}>Deskripsi: {item.deskripsi || '-'}</Text>
              <Text style={styles.cardText}>Koordinat: {koordinat}</Text>

              <TouchableOpacity style={styles.button} onPress={() => openMap(koordinat)}>
                <Icon name="map-marker" size={20} color="#fff" />
                <Text style={styles.buttonText}>Lihat Rute</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.button, { backgroundColor: '#009688' }]} onPress={() => bukaKomentarModal(item)}>
                <Icon name="comment" size={20} color="#fff" />
                <Text style={styles.buttonText}>Komentar</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      {/* Modal Komentar */}
      <Modal
        visible={komentarModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setKomentarModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Komentar Lokasi {userId}</Text>
            <FlatList
              data={komentarData}
              keyExtractor={(item) => item.id.toString()}
              style={{ maxHeight: 150 }}
              renderItem={({ item }) => (
                <View style={styles.komentarItem}>
                  <Text style={styles.komentarUser}>{item.nama_user}</Text>
                  <Text style={styles.komentarText}>{item.isi_komentar}</Text>
                </View>
              )}
            />
            <TextInput
              style={styles.input}
              placeholder="Tulis komentar..."
              value={userKomentar}
              onChangeText={setUserKomentar}
              editable={editingKomentarId === null || editingKomentarId !== null}
            />
            <TouchableOpacity style={styles.kirimButton} onPress={kirimKomentar}>
              <Text style={styles.kirimText}>
                {editingKomentarId ? 'Edit Komentar' : 'Kirim Komentar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setKomentarModalVisible(false)}>
              <Text style={{ textAlign: 'center', color: 'gray', marginTop: 10 }}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );

}

const styles = StyleSheet.create({

  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: '#fff',
    width: '90%',
    borderRadius: 10,
    padding: 15,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  komentarItem: {
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingBottom: 5,
  },
  komentarUser: {
    fontWeight: 'bold',
  },
  komentarText: {
    color: '#333',
  },
  kirimButton: {
    backgroundColor: '#388E3C',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
  },
  kirimText: {
    color: '#fff',
    textAlign: 'center',
  },

  container: { flex: 1, backgroundColor: '#F6FFF0' },
  header: {
    backgroundColor: '#388E3C',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userImage: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
  },
  username: {
    color: '#fff',
    marginLeft: 6,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 50,
    paddingRight: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  menuBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    elevation: 4,
    width: 140,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  menuText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#388E3C',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    marginVertical: 16,
    marginHorizontal: 20,
    color: '#2E7D32',
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#A5D6A7',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: 8,
    marginBottom: 10,
    resizeMode: 'cover',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#388E3C',
  },
  cardText: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#66BB6A',
    padding: 8,
    borderRadius: 6,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: '#fff',
    marginLeft: 6,
  },
});
