import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, Button, StyleSheet } from 'react-native';
import { getDrugs, getAnalytics, getSubscriptionStatus } from '../utils/api';
import DrugItem from '../components/DrugItem';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title);

export default function DrugSearchScreen() {
  const [drugs, setDrugs] = useState([]);
  const [search, setSearch] = useState('');
  const [analytics, setAnalytics] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [points, setPoints] = useState(0);

  useEffect(() => {
    async function fetchData() {
      const sub = await getSubscriptionStatus();
      setSubscription(sub);
      const drugsData = await getDrugs(search);
      setDrugs(drugsData);
      if (sub.tier === 'premium' || sub.tier === 'enterprise') {
        const analyticsData = await getAnalytics();
        setAnalytics(analyticsData);
      }
      const pointsData = await fetch(`${process.env.BACKEND_URL}/api/v1/users/points`, {
        headers: { Authorization: `Bearer ${await AsyncStorage.getItem('token')}` },
      }).then(res => res.json());
      setPoints(pointsData.total);
    }
    fetchData();
  }, [search]);

  const handleRedeem = async () => {
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/rewards/redeem`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await AsyncStorage.getItem('token')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ points: 100 }),
    }).then(res => res.json());
    alert(res.message);
    setPoints(points - 100);
  };

  const chartData = {
    labels: analytics.map(a => a.name),
    datasets: [{ label: 'Order Count', data: analytics.map(a => a.order_count), backgroundColor: 'rgba(59, 130, 246, 0.5)' }],
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search Drugs</Text>
      <Text>Subscription: {subscription?.tier || 'Free'} | Points: {points}</Text>
      {points >= 100 && <Button title="Redeem 100 Points" onPress={handleRedeem} />}
      <TextInput
        style={styles.input}
        value={search}
        onChangeText={setSearch}
        placeholder="Search drugs..."
      />
      {subscription?.tier !== 'free' && (
        <View style={styles.chart}>
          <Text style={styles.title}>Demand Analytics</Text>
          <Bar data={chartData} options={{ responsive: true }} />
        </View>
      )}
      <FlatList
        data={drugs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <DrugItem drug={item} subscription={subscription} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, padding: 8, marginBottom: 16, borderRadius: 4 },
  chart: { marginBottom: 16 },
});