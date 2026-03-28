import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';

export default function ProvenanceScreen() {
  const [provenance, setProvenance] = useState(null);
  const { batch_no } = useRoute().params;

  useEffect(() => {
    async function fetchProvenance() {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${process.env.BACKEND_URL}/api/v1/drugs/provenance/${batch_no}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then(res => res.json());
      setProvenance(res);
    }
    fetchProvenance();
  }, [batch_no]);

  if (!provenance) return <Text>Loading...</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Drug Provenance</Text>
      <Text>Drug: {provenance.product.name}</Text>
      <Text>Batch: {provenance.product.batch_no}</Text>
      <Text>Supplier: {provenance.provenance.supplier}</Text>
      <Text>Timestamp: {new Date(provenance.provenance.timestamp).toLocaleString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});