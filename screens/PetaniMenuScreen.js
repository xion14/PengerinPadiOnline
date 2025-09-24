import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal,
  TextInput, StyleSheet, ScrollView, Image, Alert, RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';

export default function PetaniMenuScreen({ navigation }) {
  const [lokasi, setLokasi] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    nama_lokasi: '',
    deskripsi: '',
    latitude: '',
    longitude: '',
  });
  const [userId, setUserId] = useState(null);
  const [petaniId, setPetaniId] = useState(null);
  const [apiUrl, setApiUrl] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [lokasiIdEdit, setLokasiIdEdit] = useState(null);
  const [selectedKomentar, setSelectedKomentar] = useState([]);
  const [komentarModalVisible, setKomentarModalVisible] = useState(false);
  const [selectedLokasi, setSelectedLokasi] = useState(null);

  useEffect(() => {
    const loadInitialData = async () => {
      const uid = await AsyncStorage.getItem('user_id');
      const storedUrl = await AsyncStorage.getItem('api_url');

      if (uid) setUserId(uid);
      if (storedUrl) setApiUrl(storedUrl);
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (userId && apiUrl) {
      fetchPetaniData(userId);
    }
  }, [userId, apiUrl]);

  const fetchPetaniData = async (uid) => {
    try {
      const response = await fetch(`${apiUrl}/get_petani_profile_by_user_id/${uid}`);
      const json = await response.json();

      if (json.status && json.petani) {
        setPetaniId(json.petani.petani_id);
        setLokasi(Array.isArray(json.lokasi) ? json.lokasi : []);
        Alert.alert('Sukses', json.petani.petani_id);
      } else {
        Alert.alert('Gagal', 'Data tidak ditemukan');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Gagal', 'Gagal menghubungi server');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (userId && apiUrl) {
      await fetchPetaniData(userId);
    }
    setRefreshing(false);
  };

  const pilihGambar = () => {
    launchImageLibrary({ mediaType: 'photo' }, (response) => {
      if (!response.didCancel && !response.errorCode) {
        const asset = response.assets[0];
        setFormData({ ...formData, foto_lokasi: asset });
      }
    });
  };

  const tambahLokasi = async () => {
    if (!petaniId || !apiUrl) return alert('Petani ID atau API belum dimuat');

    const data = new FormData();
    data.append('petani_id', petaniId);
    data.append('nama_lokasi', formData.nama_lokasi);
    data.append('deskripsi', formData.deskripsi);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);

    console.log('petani_id', petaniId);
    console.log('nama_lokasi', formData.nama_lokasi);
    console.log('deskripsi', formData.deskripsi);
    console.log('latitude', formData.latitude);
    console.log('longitude', formData.longitude);
    


    if (formData.foto_lokasi) {
      data.append('foto_lokasi', {
        uri: formData.foto_lokasi.uri,
        name: formData.foto_lokasi.fileName || 'foto.jpg',
        type: formData.foto_lokasi.type || 'image/jpeg',
      });
    }

    try {
      const res = await fetch(`${apiUrl}/tambah_lokasi`, {
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const json = await res.json();
      if (json.status) {
        alert('Lokasi berhasil ditambahkan');
        onRefresh();
        setModalVisible(false);
        setFormData({ nama_lokasi: '', deskripsi: '', latitude: '', longitude: '', foto_lokasi: null });
      } else {
        alert(json.message || 'Gagal tambah lokasi');
      }
    } catch (error) {
      console.error('Tambah lokasi error:', error);
      alert('Terjadi kesalahan saat menambahkan lokasi');
    }
  };

  

  const updateLokasi = async () => {
    if (!lokasiIdEdit || !apiUrl) return;

    const data = new FormData();
    data.append('nama_lokasi', formData.nama_lokasi);
    data.append('deskripsi', formData.deskripsi);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);

    if (formData.foto_lokasi) {
      data.append('foto_lokasi', {
        uri: formData.foto_lokasi.uri,
        name: formData.foto_lokasi.fileName || 'foto.jpg',
        type: formData.foto_lokasi.type || 'image/jpeg',
      });
    }

    try {
      const res = await fetch(`${apiUrl}/update_lokasi/${lokasiIdEdit}`, {
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const json = await res.json();
      if (json.status) {
        alert('Lokasi berhasil diperbarui');
        setModalVisible(false);
        setEditMode(false);
        setLokasiIdEdit(null);
        onRefresh();
      } else {
        alert(json.message || 'Gagal mengedit lokasi');
      }
    } catch (error) {
      console.error('Update lokasi error:', error);
      alert('Terjadi kesalahan saat memperbarui lokasi');
    }
  };

  const hapusLokasi = (lokasiId) => {
    if (!apiUrl) return;
    Alert.alert(
      'Konfirmasi',
      'Apakah Anda yakin ingin menghapus lokasi ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya',
          onPress: async () => {
            try {
              const response = await fetch(`${apiUrl}/delete_lokasi/${lokasiId}`, {
                method: 'GET',
              });
              const result = await response.json();

              if (result.status) {
                Alert.alert('Sukses', result.message);
                onRefresh();
              } else {
                Alert.alert('Gagal', result.message);
              }
            } catch (error) {
              console.error('Gagal hapus lokasi:', error);
              Alert.alert('Error', 'Terjadi kesalahan saat menghapus lokasi.');
            }
          }
        }
      ],
      { cancelable: true }
    );
  };

  const fetchKomentarLokasi = async (lokasiId, lokasiData) => {
    if (!apiUrl) return;
    try {
      const response = await fetch(`${apiUrl}/komentar_lokasi_get/${lokasiId}`);
      const json = await response.json();
      if (json.status) {
        setSelectedKomentar(json.komentar || []);
        setSelectedLokasi(lokasiData);
        setKomentarModalVisible(true);
      } else {
        Alert.alert('Gagal', 'Komentar tidak ditemukan');
      }
    } catch (error) {
      console.error('Gagal ambil komentar:', error);
      Alert.alert('Error', 'Tidak bisa mengambil komentar');
    }
  };

  const bukaModalEdit = (lokasi) => {
    setFormData({
      nama_lokasi: lokasi.nama_lokasi,
      deskripsi: lokasi.deskripsi,
      latitude: lokasi.latitude.toString(),
      longitude: lokasi.longitude.toString(),
      foto_lokasi: null,
    });
    setLokasiIdEdit(lokasi.id);
    setEditMode(true);
    setModalVisible(true);
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.replace('Login');
  };
  

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Menu Petani</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => setModalVisible(true)}>
        <Text style={styles.buttonText}>+ Tambah Lokasi </Text>
      </TouchableOpacity>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {lokasi.length > 0 ? (
          lokasi.map((item, index) => (
            <View key={index} style={styles.card}>

              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 5 }}>

                {/* Tombol Edit */}
                <TouchableOpacity onPress={() => bukaModalEdit(item)} style={styles.editButton}>
                  <Text style={styles.buttonText}>Edit</Text>
                </TouchableOpacity>

                {/* Tombol Hapus */}
                <TouchableOpacity onPress={() => hapusLokasi(item.id)} style={styles.deleteButton}>
                  <Text style={styles.buttonText}>Hapus</Text>
                </TouchableOpacity>
              </View>

              {/* Konten lokasi yang bisa diklik untuk melihat komentar */}
              <TouchableOpacity onPress={() => fetchKomentarLokasi(item.id, item)} style={{ marginTop: 10 }}>
                <Text style={styles.cardTitle}>{item.nama_lokasi}</Text>
                <Text>Deskripsi: {item.deskripsi}</Text>
                <Text>Latitude: {item.latitude}</Text>
                <Text>Longitude: {item.longitude}</Text>
                <Text>Tanggal: {item.created_at}</Text>

                {item.foto_lokasi ? (
                  <Image
                    source={{ uri: `http://192.168.2.1/PETANI_API/uploads/lokasi/${item.foto_lokasi}` }}
                    style={styles.image}
                  />
                ) : null}
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <Text style={{ textAlign: 'center', marginTop: 20 }}>Belum ada lokasi.</Text>
        )}
      </ScrollView>


      {/* Modal Komentar */}
      <Modal visible={komentarModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Komentar Lokasi</Text>
            {selectedLokasi && (
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>
                {selectedLokasi.nama_lokasi}
              </Text>
            )}
            <ScrollView style={{ maxHeight: 200 }}>
              {selectedKomentar.length > 0 ? (
                selectedKomentar.map((komentar, index) => (
                  <View key={index} style={{ marginBottom: 10 }}>
                    <Text style={{ fontWeight: 'bold' }}>{komentar.nama_pengguna}</Text>
                    <Text>{komentar.isi_komentar}</Text>
                    <Text style={{ fontSize: 12, color: 'gray' }}>{komentar.created_at}</Text>
                  </View>
                ))
              ) : (
                <Text>Tidak ada komentar.</Text>
              )}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setKomentarModalVisible(false)}
              style={{
                backgroundColor: '#6c757d', // abu-abu gelap
                padding: 12,
                borderRadius: 8,
                alignItems: 'center',
                marginTop: 10,
              }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Tutup</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

      {/* Modal Tambah */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Tambah Lokasi</Text>
            <TextInput
              placeholder="Nama Lokasi contoh : pertanian padi (aktif / tidak aktif)"
              style={styles.input}
              value={formData.nama_lokasi}
              onChangeText={(text) => setFormData({ ...formData, nama_lokasi: text })}
            />
            <TextInput
              placeholder="Deskripsi contoh : Padi Sawah luas 10 hektar biaya 100 juta"
              style={styles.input}
              value={formData.deskripsi}
              onChangeText={(text) => setFormData({ ...formData, deskripsi: text })}
            />
            <TextInput
              placeholder="Latitude contoh : -7.123456"
              keyboardType="decimal-pad"
              style={styles.input}
              value={formData.latitude}
              onChangeText={(text) => setFormData({ ...formData, latitude: text })}
            />
            <TextInput
              placeholder="Longitude contoh : 112.123456"
              keyboardType="decimal-pad"
              style={styles.input}
              value={formData.longitude}
              onChangeText={(text) => setFormData({ ...formData, longitude: text })}
            />

            <TouchableOpacity style={styles.uploadButton} onPress={pilihGambar}>
              <Text style={styles.buttonText}>Pilih Gambar</Text>
            </TouchableOpacity>

            {formData.foto_lokasi && (
              <Image
                source={{ uri: formData.foto_lokasi.uri }}
                style={{ width: 100, height: 100, marginVertical: 10 }}
              />
            )}


            <View style={styles.buttonRow}>


              <TouchableOpacity style={styles.saveButton} onPress={editMode ? updateLokasi : tambahLokasi}>
                <Text style={styles.buttonText}>Simpan</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.buttonText}>Batal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  editButton: {
    backgroundColor: '#007bff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-end',
    marginBottom: 5,
  },

  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10
  },
  headerText: { fontSize: 20, fontWeight: 'bold' },
  logoutText: { color: 'red' },
  button: {
    backgroundColor: '#28a745', padding: 10, borderRadius: 6, alignItems: 'center', marginBottom: 10
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  card: {
    backgroundColor: '#fff', padding: 15, borderRadius: 10,
    marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2, shadowRadius: 2, elevation: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  image: { width: '100%', height: 200, borderRadius: 8, marginTop: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' },
  modal: { backgroundColor: '#fff', margin: 20, borderRadius: 8, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  input: {
    borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 6,
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: 'row', justifyContent: 'space-between'
  },
  saveButton: {
    backgroundColor: '#007bff', padding: 10, flex: 1, borderRadius: 6, marginRight: 5,
  },
  cancelButton: {
    backgroundColor: '#dc3545', padding: 10, flex: 1, borderRadius: 6, marginLeft: 5,
  },
  uploadButton: {
    backgroundColor: '#888',
    padding: 10,
    marginTop: 10,
    borderRadius: 5,
    alignItems: 'center',
  },

  deleteButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-end',
    marginBottom: 5,
    marginTop: 5,
  },

});
