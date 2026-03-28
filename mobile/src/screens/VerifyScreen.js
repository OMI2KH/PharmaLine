import React, { useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import axios from 'axios';
import { useAuth } from '../utils/api';

export default function VerifyScreen() {
  const { user } = useAuth();
  const [files, setFiles] = useState({});
  const [licenseNo, setLicenseNo] = useState('');

  const pickDocument = async (type) => {
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
    if (result.assets && !result.canceled) {
      setFiles({ ...files, [type]: result.assets[0] });
    }
  };

  const handleAutoVerify = async () => {
    try {
      await axios.post(`${process.env.BACKEND_URL}/api/v1/pharmacy/verify-auto`, { licenseNo }, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      alert('Auto-verification successful!');
    } catch (err) {
      alert('Auto-verification failed: ' + err.response?.data?.error);
    }
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    Object.keys(files).forEach((type) => {
      formData.append('documents', {
        uri: files[type].uri,
        name: files[type].name,
        type: files[type].mimeType,
      });
    });

    try {
      await axios.post(`${process.env.BACKEND_URL}/api/v1/upload/documents`, formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      alert('Documents uploaded successfully!');
    } catch (err) {
      alert('Upload failed: ' + err.response?.data?.error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upload Verification Documents</Text>
      <TextInput
        style={styles.input}
        value={licenseNo}
        onChangeText={setLicenseNo}
        placeholder="EFDA License Number"
      />
      <Button title="Auto-Verify License" onPress={handleAutoVerify} />
      {user.role === 'supplier' ? (
        <>
          <Button title="Pick EFDA License" onPress={() => pickDocument('efda_license')} />
          <Button title="Pick TIN" onPress={() => pickDocument('tin')} />
        </>
      ) : (
        <>
          <Button title="Pick Pharmacy License" onPress={() => pickDocument('pharmacy_license')} />
          <Button title="Pick Pharmacist ID" onPress={() => pickDocument('pharmacist_id')} />
        </>
      )}
      <Button title="Submit Documents" onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, padding: 8, marginBottom: 16, borderRadius: 4 },
});