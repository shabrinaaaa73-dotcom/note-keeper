// App.js
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  TextInput, TouchableOpacity, FlatList, Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── KONSTANTA KEY STORAGE ────────────────────────────────────────────────────
const STORAGE_KEY   = '@notekeeper_notes';
const COUNTER_KEY   = '@notekeeper_total_dibuat';
const DARKMODE_KEY  = '@notekeeper_dark_mode';

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [notes, setNotes]             = useState([]);
  const [input, setInput]             = useState('');
  const [totalDibuat, setTotalDibuat] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark]           = useState(false);
  const [editId, setEditId]           = useState(null);
  const [editText, setEditText]       = useState('');

  // ── Muat data saat app pertama dibuka ──────────────────────────────────────
  useEffect(() => {
    muatDariStorage();
    muatCounter();
    muatDarkMode();
  }, []);

  // ── Helper: simpan notes ke AsyncStorage ───────────────────────────────────
  async function simpanKeStorage(notesArray) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notesArray));
    } catch (e) {
      console.log('Gagal menyimpan:', e);
    }
  }

  // ── Helper: baca notes dari AsyncStorage ───────────────────────────────────
  async function muatDariStorage() {
    try {
      const jsonString = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonString != null) setNotes(JSON.parse(jsonString));
    } catch (e) {
      console.log('Gagal memuat:', e);
    }
  }

  // ── Helper: counter total catatan pernah dibuat ────────────────────────────
  async function muatCounter() {
    try {
      const nilai = await AsyncStorage.getItem(COUNTER_KEY);
      if (nilai != null) setTotalDibuat(Number(nilai));
    } catch (e) {
      console.log('Gagal memuat counter:', e);
    }
  }

  async function naikkanCounter() {
    try {
      const baru = totalDibuat + 1;
      setTotalDibuat(baru);
      await AsyncStorage.setItem(COUNTER_KEY, baru.toString());
    } catch (e) {
      console.log('Gagal menyimpan counter:', e);
    }
  }

  // ── Helper: dark mode tersimpan ────────────────────────────────────────────
  async function muatDarkMode() {
    try {
      const nilai = await AsyncStorage.getItem(DARKMODE_KEY);
      if (nilai != null) setIsDark(nilai === 'true');
    } catch (e) {
      console.log('Gagal memuat dark mode:', e);
    }
  }

  async function toggleDarkMode() {
    try {
      const baru = !isDark;
      setIsDark(baru);
      await AsyncStorage.setItem(DARKMODE_KEY, baru.toString());
    } catch (e) {
      console.log('Gagal menyimpan dark mode:', e);
    }
  }

  // ── CRUD: Tambah ───────────────────────────────────────────────────────────
  function tambahCatatan() {
    if (input.trim() === '') return;
    const catatanBaru = {
      id: Date.now().toString(),
      teks: input.trim(),
      selesai: false,
      tanggal: new Date().toLocaleDateString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric',
      }),
    };
    const notesBaru = [catatanBaru, ...notes];
    setNotes(notesBaru);
    simpanKeStorage(notesBaru);
    naikkanCounter();
    setInput('');
  }

  // ── CRUD: Toggle selesai (UPDATE) ──────────────────────────────────────────
  function toggleSelesai(id) {
    const notesBaru = notes.map((item) =>
      item.id === id ? { ...item, selesai: !item.selesai } : item
    );
    setNotes(notesBaru);
    simpanKeStorage(notesBaru);
  }

  // ── CRUD: Hapus dengan konfirmasi Alert ────────────────────────────────────
  function hapusCatatan(id) {
    Alert.alert(
      'Hapus Catatan',
      'Yakin ingin menghapus catatan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            const notesBaru = notes.filter((item) => item.id !== id);
            setNotes(notesBaru);
            simpanKeStorage(notesBaru);
          },
        },
      ]
    );
  }

  // ── CRUD: Edit teks catatan (UPDATE) ──────────────────────────────────────
  function mulaiEdit(item) {
    setEditId(item.id);
    setEditText(item.teks);
  }

  function simpanEdit() {
    if (editText.trim() === '') return;
    const notesBaru = notes.map((item) =>
      item.id === editId ? { ...item, teks: editText.trim() } : item
    );
    setNotes(notesBaru);
    simpanKeStorage(notesBaru);
    setEditId(null);
    setEditText('');
  }

  function batalEdit() {
    setEditId(null);
    setEditText('');
  }

  // ── Hapus Semua catatan ────────────────────────────────────────────────────
  function hapusSemua() {
    if (notes.length === 0) return;
    Alert.alert(
      'Hapus Semua Catatan',
      `Yakin ingin menghapus semua ${notes.length} catatan? Tindakan ini tidak bisa dibatalkan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: () => {
            setNotes([]);
            simpanKeStorage([]);
          },
        },
      ]
    );
  }

  // ── Search/Filter di memori ────────────────────────────────────────────────
  const notesTampil = searchQuery.trim() === ''
    ? notes
    : notes.filter((item) =>
        item.teks.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const jumlahSelesai = notes.filter((n) => n.selesai).length;

  // ── Theming ────────────────────────────────────────────────────────────────
  const t = isDark ? darkTheme : lightTheme;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: t.bg }]}>

      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: t.title }]}>📝 NoteKeeper</Text>
        <TouchableOpacity onPress={toggleDarkMode} style={styles.darkToggle}>
          <Text style={styles.darkToggleText}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
      </View>

      {/* Statistik */}
      <Text style={[styles.counter, { color: t.sub }]}>
        Total dibuat: {totalDibuat} · Selesai: {jumlahSelesai}/{notes.length}
      </Text>

      {/* Input + Tombol Tambah */}
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          placeholder="Tulis catatan baru..."
          placeholderTextColor={t.sub}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={tambahCatatan}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={tambahCatatan}>
          <Text style={styles.addBtnText}>Tambah</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchRow]}>
        <TextInput
          style={[styles.searchInput, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          placeholder="🔎 Cari catatan..."
          placeholderTextColor={t.sub}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
            <Text style={{ color: t.sub, fontSize: 16 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Info hasil pencarian */}
      {searchQuery.trim() !== '' && (
        <Text style={[styles.searchInfo, { color: t.sub }]}>
          Ditemukan {notesTampil.length} catatan untuk "{searchQuery}"
        </Text>
      )}

      {/* Daftar Catatan */}
      <FlatList
        data={notesTampil}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: t.sub }]}>
            {searchQuery ? 'Tidak ada catatan yang cocok 🔍' : 'Belum ada catatan. Tambahkan satu! ✍️'}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.noteCard, { backgroundColor: t.card, borderLeftColor: item.selesai ? '#aaa' : '#00b894' }]}>
            {/* Tap teks untuk toggle selesai */}
            <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleSelesai(item.id)}>
              <Text style={[styles.noteText, { color: t.text }, item.selesai && styles.noteSelesai]}>
                {item.selesai ? '✅ ' : '⬜ '}{item.teks}
              </Text>
              {item.tanggal && (
                <Text style={[styles.tanggal, { color: t.sub }]}>{item.tanggal}</Text>
              )}
            </TouchableOpacity>
            {/* Tombol edit & hapus */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity onPress={() => mulaiEdit(item)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.editBtn}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => hapusCatatan(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.deleteBtn}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Tombol Hapus Semua */}
      {notes.length > 0 && (
        <TouchableOpacity style={styles.hapusSemua} onPress={hapusSemua}>
          <Text style={styles.hapusSemualText}>🧹 Hapus Semua ({notes.length})</Text>
        </TouchableOpacity>
      )}

      {/* Modal Edit */}
      {editId !== null && (
        <View style={[styles.editOverlay]}>
          <View style={[styles.editModal, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[styles.editTitle, { color: t.title }]}>✏️ Edit Catatan</Text>
            <TextInput
              style={[styles.editInput, { backgroundColor: t.bg, borderColor: t.border, color: t.text }]}
              value={editText}
              onChangeText={setEditText}
              multiline
              autoFocus
              placeholder="Edit catatan..."
              placeholderTextColor={t.sub}
            />
            <View style={styles.editBtnRow}>
              <TouchableOpacity style={styles.batalBtn} onPress={batalEdit}>
                <Text style={styles.batalBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.simpanBtn} onPress={simpanEdit}>
                <Text style={styles.simpanBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── TEMA ─────────────────────────────────────────────────────────────────────
const lightTheme = {
  bg: '#f5f5f5', card: '#fff', text: '#0a2e0a',
  title: '#0a2e0a', sub: '#888', border: '#ddd',
};
const darkTheme = {
  bg: '#121212', card: '#1e1e1e', text: '#e0e0e0',
  title: '#a8e6cf', sub: '#888', border: '#333',
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container:      { flex: 1, paddingTop: 40 },
  headerRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 4, paddingHorizontal: 16 },
  title:          { fontSize: 24, fontWeight: 'bold', textAlign: 'center', flex: 1 },
  darkToggle:     { padding: 6 },
  darkToggleText: { fontSize: 22 },
  counter:        { fontSize: 13, textAlign: 'center', marginBottom: 14 },

  inputRow: { flexDirection: 'row', marginBottom: 10, paddingHorizontal: 16 },
  input: {
    flex: 1, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 15,
    borderWidth: 1, marginRight: 8,
  },
  addBtn:     { backgroundColor: '#00b894', borderRadius: 8, paddingHorizontal: 18, justifyContent: 'center' },
  addBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },

  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, paddingHorizontal: 16 },
  searchInput: {
    flex: 1, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 8, fontSize: 14,
    borderWidth: 1,
  },
  clearBtn:   { position: 'absolute', right: 24, padding: 4 },
  searchInfo: { fontSize: 12, paddingHorizontal: 16, marginBottom: 8 },

  noteCard: {
    borderRadius: 8, padding: 14, marginBottom: 10,
    borderLeftWidth: 4,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  noteText:    { fontSize: 15, flex: 1, marginRight: 8 },
  noteSelesai: { textDecorationLine: 'line-through', color: '#aaa' },
  tanggal:     { fontSize: 11, marginTop: 3 },
  deleteBtn:   { fontSize: 20 },
  empty:       { textAlign: 'center', marginTop: 40, fontSize: 14 },

  hapusSemua:     { margin: 16, backgroundColor: '#ff6b6b', borderRadius: 8, padding: 12, alignItems: 'center' },
  hapusSemualText:{ color: '#fff', fontWeight: 'bold', fontSize: 14 },

  editBtn: { fontSize: 18 },
  editOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 100,
  },
  editModal: {
    width: '85%', borderRadius: 12, padding: 20, borderWidth: 1,
  },
  editTitle:  { fontSize: 17, fontWeight: 'bold', marginBottom: 12 },
  editInput: {
    borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 15,
    minHeight: 80, textAlignVertical: 'top', marginBottom: 14,
  },
  editBtnRow:    { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  batalBtn:      { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#ccc' },
  batalBtnText:  { fontWeight: 'bold', color: '#333' },
  simpanBtn:     { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#00b894' },
  simpanBtnText: { fontWeight: 'bold', color: '#fff' },
});