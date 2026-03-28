import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import axios from 'axios';

export default function PharmacyListScreen() {
  const [pharmacies, setPharmacies] = useState([]);

  useEffect(() => {
    async function fetchPharmacies() {
      const res = await axios.get(`${process.env.BACKEND_URL}/api/v1/pharmacy`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setPharmacies(res.data);
    }
    fetchPharmacies();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pharmacies</Text>
      <FlatList
        data={pharmacies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text>{item.email} {item.verified ? '✅' : ''}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  item: { padding: 8, borderBottomWidth: 1, borderBottomColor: '#ccc' },
});