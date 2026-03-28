import React, { useState } from 'react';
import { View, Text, Picker, Button, StyleSheet } from 'react-native';
import { subscribe } from '../utils/api';
import { useNavigation } from '@react-navigation/native';

export default function SubscribeScreen() {
  const [tier, setTier] = useState('free');
  const [error, setError] = useState('');
  const navigation = useNavigation();

  const handleSubmit = async () => {
    try {
      const { paymentUrl } = await subscribe({ tier });
      if (tier === 'free') {
        navigation.navigate('DrugSearch');
      } else {
        alert(`Open payment URL: ${paymentUrl}`);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Your Subscription</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Picker
        selectedValue={tier}
        onValueChange={setTier}
        style={styles.picker}
      >
        <Picker.Item label="Free (Limited Features)" value="free" />
        <Picker.Item label="Premium (1200 ETB/month)" value="premium" />
        <Picker.Item label="Enterprise (6000 ETB/month)" value="enterprise" />
      </Picker>
      <Button title="Subscribe" onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  picker: { borderWidth: 1, padding: 8, marginBottom: 16, borderRadius: 4 },
  error: { color: 'red', marginBottom: 16 },
});