import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PharmacyItem({ pharmacy }) {
  return (
    <View style={styles.container}>
      <Text>{pharmacy.email} {pharmacy.verified ? '✅' : ''}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: 'white', marginBottom: 8, borderRadius: 4 },
});