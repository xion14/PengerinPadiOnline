import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  FlatList,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  Linking,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';

export default function AdminMenuScreen({ navigation }) {
  const [apiUrl, setApiUrl] = useState('');
  const [showUserModal, setShowUserModal] = useState(false);
  const [showPetaniModal, setShowPetaniModal] = useState(false);
  const [showLokasiModal, setShowLokasiModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [lokasis, setLokasis] = useState([]);
  const [petanis, setPetanis] = useState([]);
  const [loadingLokasi, setLoadingLokasi] = useState(false);
  const [dataPetani, setDataPetani] = useState([]);
  const [showTambahLokasiModal, setShowTambahLokasiModal] = useState(false);

  const [newPetani, setNewPetani] = useState({
    nama: '',
    lokasi: '',
    kapasitas: '',
    fasilitas: '',
    waktu: '',
    alamat: '',
    komentar: '',
  });

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedLokasi, setSelectedLokasi] = useState(null);
  const [editData, setEditData] = useState({
    id: '',
    nama_lokasi: '',
    deskripsi: '',
    latitude: '',
    longitude: '',
    foto_lokasi: null,
  });

  const [formTambahLokasi, setFormTambahLokasi] = useState({
    petani_id: '',
    nama_lokasi: '',
    deskripsi: '',
    latitude: '',
    longitude: '',
    foto_lokasi: null,
  });

  useEffect(() => {
    const loadApiUrl = async () => {
      const url = await AsyncStorage.getItem('api_url');
      if (url) setApiUrl(url);
    };
    loadApiUrl();
  }, []);

  const fetchDataPetani = async () => {
    try {
      const response = await fetch(`${apiUrl}/semua_petani`);
      const json = await response.json();
      if (json.status && Array.isArray(json.petani)) {
        setDataPetani(json.petani);
      } else {
        Alert.alert('Gagal', 'Gagal mengambil data petani');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal menghubungi server');
    }
  };

  const handleEditLokasi = (lokasi) => {
    setSelectedLokasi(lokasi);
    setEditData({
      id: lokasi.id,
      nama_lokasi: lokasi.nama_lokasi,
      deskripsi: lokasi.deskripsi,
      latitude: lokasi.latitude,
      longitude: lokasi.longitude,
      foto_lokasi: null,
    });
    setEditModalVisible(true);
  };

  const submitUpdateLokasi = async () => {
    const formData = new FormData();
    formData.append('nama_lokasi', editData.nama_lokasi);
    formData.append('deskripsi', editData.deskripsi);
    formData.append('latitude', editData.latitude);
    formData.append('longitude', editData.longitude);
    if (editData.foto_lokasi?.uri) {
      formData.append('foto_lokasi', {
        uri: editData.foto_lokasi.uri,
        name: editData.foto_lokasi.name || 'foto.jpg',
        type: editData.foto_lokasi.type || 'image/jpeg',
      });
    }

    try {
      const response = await fetch(`${apiUrl}/update_lokasi/${editData.id}`, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const text = await response.text();
      const json = JSON.parse(text);
      if (json.status) {
        Alert.alert('Sukses', 'Data lokasi diperbarui');
        fetchLokasiPetani();
        setEditModalVisible(false);
      } else {
        Alert.alert('Gagal', json.message || 'Update gagal');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal mengupdate data');
    }
  };

  const handleDeleteLokasi = (id) => {
    Alert.alert('Konfirmasi', 'Apakah kamu yakin ingin menghapus lokasi ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${apiUrl}/delete_lokasi/${id}`, {
              method: 'POST',
            });
            const text = await response.text();
            const json = JSON.parse(text);
            if (json.status) {
              Alert.alert('Sukses', 'Lokasi berhasil dihapus');
              fetchLokasiPetani();
            } else {
              Alert.alert('Gagal', json.message || 'Gagal menghapus lokasi');
            }
          } catch (error) {
            Alert.alert('Error', 'Terjadi kesalahan saat menghapus lokasi');
          }
        },
      },
    ]);
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${apiUrl}/semua_user_get`);
      const json = await response.json();
      if (json.status) {
        setUsers(json.users);
      } else {
        Alert.alert('Gagal', 'Tidak dapat mengambil data user');
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan saat mengambil data');
    }
  };

  const handleVerifikasi = async (userId) => {
    try {
      const response = await fetch(`${apiUrl}/verifikasi_user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      });
      const json = await response.json();
      if (json.status) {
        Alert.alert('Sukses', 'User berhasil diverifikasi');
        fetchUsers();
      } else {
        Alert.alert('Gagal', json.message || 'Gagal memverifikasi');
      }
    } catch (error) {
      Alert.alert('Error', 'Tidak dapat menghubungi server');
    }
  };

  const addPetani = () => {
    const newId = (petanis.length + 1).toString();
    setPetanis([...petanis, { id: newId, ...newPetani }]);
    setNewPetani({
      nama: '',
      lokasi: '',
      kapasitas: '',
      fasilitas: '',
      waktu: '',
      alamat: '',
      komentar: '',
    });
  };

  const fetchLokasiPetani = async () => {
    setLoadingLokasi(true);
    try {
      const response = await fetch(`${apiUrl}/semua_lokasi_get`);
      const json = await response.json();
      if (Array.isArray(json)) {
        setLokasis(json);
      } else {
        Alert.alert('Gagal', 'Format data tidak sesuai');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal memuat data lokasi');
    } finally {
      setLoadingLokasi(false);
    }
  };

  const bukaDiMaps = (lat, lng) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Tidak dapat membuka Google Maps');
    });
  };

const submitTambahLokasi = async () => {
  if (!formTambahLokasi.petani_id || !formTambahLokasi.nama_lokasi) {
    Alert.alert('Validasi', 'Petani dan nama lokasi wajib diisi');
    return;
  }

  const formData = new FormData();
  formData.append('petani_id', formTambahLokasi.petani_id);
  formData.append('nama_lokasi', formTambahLokasi.nama_lokasi);
  formData.append('deskripsi', formTambahLokasi.deskripsi || '');
  formData.append('latitude', formTambahLokasi.latitude || '');
  formData.append('longitude', formTambahLokasi.longitude || '');

  // Hanya tambahkan foto jika tersedia
  if (formTambahLokasi.foto_lokasi) {
    formData.append('foto_lokasi', {
      uri: formTambahLokasi.foto_lokasi.uri,
      name: formTambahLokasi.foto_lokasi.fileName || 'foto.jpg',
      type: formTambahLokasi.foto_lokasi.type || 'image/jpeg',
    });
  }

  try {
    const response = await fetch(`${apiUrl}/tambah_lokasi`, {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });
    const json = await response.json();
    if (json.status) {
      Alert.alert('Sukses', 'Lokasi berhasil ditambahkan');
      setFormTambahLokasi({
        petani_id: '',
        nama_lokasi: '',
        deskripsi: '',
        latitude: '',
        longitude: '',
        foto_lokasi: null,
      });
      setShowTambahLokasiModal(false);
      fetchLokasiPetani();
    } else {
      Alert.alert('Gagal', json.message || 'Gagal menyimpan data');
    }
  } catch (error) {
    Alert.alert('Error', 'Terjadi kesalahan saat mengirim data');
  }
};


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Menu Admin</Text>

      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => {
          fetchUsers();
          setShowUserModal(true);
        }}
      >
        <Text style={styles.menuText}>📋 Lihat Data User</Text>
      </TouchableOpacity>


      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => {
          fetchLokasiPetani();
          fetchDataPetani(); // Tambahkan ini!
          setShowLokasiModal(true);
        }}
      >
        <Text style={styles.menuText}>📍 Lokasi Pengeringan Petani</Text>
      </TouchableOpacity>


      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => navigation.navigate('Login')}
      >
        <Image
          source={require('../image/user.png')}
          style={{ width: 20, height: 20, marginRight: 8 }}
        />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* Modal User */}
      <Modal visible={showUserModal} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Daftar User</Text>
          <FlatList
            data={users}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.bold}>{item.username}</Text>
                <Text>Email: {item.email}</Text>
                <Text>Role: {item.role}</Text>
                <Text>Verified: {item.is_verified == 1 ? 'Ya' : 'Tidak'}</Text>
                {item.is_verified == 0 && (
                  <TouchableOpacity
                    style={styles.verifButton}
                    onPress={() => handleVerifikasi(item.id)}
                  >
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>Verifikasi</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          />
          <TouchableOpacity
            onPress={() => setShowUserModal(false)}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </Modal>




      {/* Modal Edit Lokasi */}
      <Modal visible={editModalVisible} animationType="slide">
        <ScrollView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Edit Lokasi</Text>

          {[
            ['Nama Lokasi', 'nama_lokasi'],
            ['Deskripsi', 'deskripsi'],
            ['Latitude', 'latitude'],
            ['Longitude', 'longitude'],
          ].map(([label, key]) => (
            <TextInput
              key={key}
              style={styles.input}
              placeholder={label}
              value={editData[key]}
              onChangeText={(text) => setEditData({ ...editData, [key]: text })}
            />
          ))}

          <TouchableOpacity
            style={styles.mapsButton}
            onPress={async () => {
              launchImageLibrary(
                { mediaType: 'photo', quality: 0.8 },
                (response) => {
                  if (response.didCancel) return;
                  if (response.errorCode) {
                    Alert.alert('Error', 'Gagal memilih gambar');
                    return;
                  }

                  const asset = response.assets?.[0];
                  if (asset) {
                    setEditData({
                      ...editData,
                      foto_lokasi: {
                        uri: asset.uri,
                        type: asset.type,
                        name: asset.fileName || 'foto.jpg',
                      },
                    });
                  }
                }
              );

            }}
          >
            <Text style={styles.mapsButtonText}>📷 Pilih Foto Baru</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.addButton} onPress={submitUpdateLokasi}>
            <Text style={{ color: 'white' }}>💾 Simpan Perubahan</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setEditModalVisible(false)} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Tutup</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>

      {/* Modal tambah Lokasi Pengeringan */}
      <Modal visible={showTambahLokasiModal} animationType="slide">
        <ScrollView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Tambah Lokasi Baru</Text>

          <Text style={{ fontWeight: 'bold' }}>Pilih Petani</Text>
          {dataPetani.length === 0 ? (
            <Text>Memuat data petani...</Text>
          ) : (
            dataPetani.map((petani) => (
              <TouchableOpacity
                key={petani.id}
                onPress={() =>
                  setFormTambahLokasi({ ...formTambahLokasi, petani_id: petani.id })
                }
                style={{
                  padding: 8,
                  backgroundColor:
                    formTambahLokasi.petani_id === petani.id ? '#4caf50' : '#e0e0e0',
                  borderRadius: 6,
                  marginVertical: 4,
                }}
              >
                <Text style={{ color: formTambahLokasi.petani_id === petani.id ? 'white' : 'black' }}>
                  {petani.nama_lengkap}
                </Text>
              </TouchableOpacity>
            ))
          )}

          {[
            ['Nama Lokasi', 'nama_lokasi'],
            ['Deskripsi', 'deskripsi'],
            ['Latitude', 'latitude'],
            ['Longitude', 'longitude'],
            ['Nama File Foto (jika ada)', 'foto_lokasi'],
          ].map(([label, key]) => (
            <TextInput
              key={key}
              style={styles.input}
              placeholder={label}
              value={formTambahLokasi[key]}
              onChangeText={(text) =>
                setFormTambahLokasi({ ...formTambahLokasi, [key]: text })
              }
            />
          ))}

          <TouchableOpacity style={styles.addButton} onPress={submitTambahLokasi}>
            <Text style={{ color: 'white' }}>💾 Simpan Lokasi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowTambahLokasiModal(false)}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>Tutup</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>

      {/* Modal Lokasi Pengeringan */}
      <Modal visible={showLokasiModal} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>📍 Lokasi Pengeringan Petani</Text>
          {loadingLokasi ? (
            <ActivityIndicator size="large" color="#4caf50" />
          ) : (
            <FlatList
              data={lokasis}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => {
                const imageUrl = item.foto_lokasi
                  ? { uri: `http://192.168.2.1/PETANI_API/uploads/lokasi/${item.foto_lokasi}` }
                  : require('../image/default.jpeg');

                return (
                  <View style={styles.card}>
                    <Image source={imageUrl} style={styles.imageLokasi} />
                    <Text style={styles.bold}>📍 {item.nama_lokasi}</Text>
                    <Text>Petani: {item.petani?.nama_lengkap || '-'}</Text>
                    <Text>Deskripsi: {item.deskripsi || '-'}</Text>
                    <Text>Latitude: {item.latitude}</Text>
                    <Text>Longitude: {item.longitude}</Text>

                    <TouchableOpacity
                      style={styles.mapsButton}
                      onPress={() => bukaDiMaps(item.latitude, item.longitude)}
                    >
                      <Text style={styles.mapsButtonText}>🗺️ Lihat di Google Maps</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.mapsButton, { backgroundColor: '#ff9800', marginTop: 8 }]}
                      onPress={() => handleEditLokasi(item)}
                    >
                      <Text style={styles.mapsButtonText}>✏️ Edit Lokasi</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.mapsButton, { backgroundColor: '#f44336', marginTop: 8 }]}
                      onPress={() => handleDeleteLokasi(item.id)}
                    >
                      <Text style={styles.mapsButtonText}>🗑️ Hapus Lokasi</Text>
                    </TouchableOpacity>


                  </View>
                );
              }}
            />

          )}

          <TouchableOpacity
            style={[styles.addButton, { marginTop: 10 }]}
            onPress={() => setShowTambahLokasiModal(true)}
          >
            <Text style={{ color: 'white' }}>➕ Tambah Lokasi Baru</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowLokasiModal(false)}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </Modal>



    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e6ffe6',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2e7d32',
    textAlign: 'center',
  },
  menuButton: {
    backgroundColor: '#4caf50',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginVertical: 8,
    alignItems: 'center',
  },
  menuText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff7043',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'center',
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f2fff2',
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 10,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 8,
    marginVertical: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  bold: {
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  input: {
    borderWidth: 1,
    borderColor: '#a5d6a7',
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    fontSize: 14,
    marginVertical: 6,
  },
  addButton: {
    backgroundColor: '#2196f3',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  closeButton: {
    marginTop: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#1976d2',
    fontWeight: 'bold',
    fontSize: 16,
  },
  verifButton: {
    backgroundColor: '#388e3c',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  imageLokasi: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
    resizeMode: 'cover',
  },
  mapsButton: {
    marginTop: 10,
    backgroundColor: '#4285F4',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  mapsButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
