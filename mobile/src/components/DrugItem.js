import React from 'react';
import { View, Text, Image, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DrugItem({ drug, subscription }) {
  const navigation = useNavigation();

  const handleOrder = async () => {
    const token = await AsyncStorage.getItem('token');
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: drug.id, quantity: drug.moq }),
    }).then(res => res.json());
    if (res.orderId) {
      const paymentRes = await fetch(`${process.env.BACKEND_URL}/api/v1/payments/telebirr`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: res.amount, orderId: res.orderId }),
      }).then(res => res.json());
      // Handle redirect in mobile (e.g., open URL in WebView)
      alert(`Open payment URL: ${paymentRes.paymentUrl}`);
    } else {
      alert(res.error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{drug.name}</Text>
      <Text>Batch: {drug.batch_no}</Text>
      <Text>Expiry: {new Date(drug.expiry).toLocaleDateString()}</Text>
      <Text>MOQ: {drug.moq}</Text>
      <Text>Price: {drug.price} ETB</Text>
      <Image source={{ uri: drug.qr_code }} style={styles.qr} />
      <Button title="Order Now" onPress={handleOrder} />
      {(subscription?.tier === 'premium' || subscription?.tier === 'enterprise') && (
        <Button title="View Provenance" onPress={() => navigation.navigate('Provenance', { batch_no: drug.batch_no })} />
      )}
      <Button title="Create Shipment" onPress={async () => {
        const res = await fetch(`${process.env.BACKEND_URL}/api/v1/logistics/create-shipment`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${await AsyncStorage.getItem('token')}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: 1, destination: 'Addis Ababa' }),
        }).then(res => res.json());
        alert(`Shipment created: ${res.trackingId}`);
      }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: 'white', marginBottom: 8, borderRadius: 4 },
  title: { fontSize: 18, fontWeight: 'bold' },
  qr: { width: 100, height: 100, marginVertical: 8 },
});