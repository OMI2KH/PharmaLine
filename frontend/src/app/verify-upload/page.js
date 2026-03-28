'use client';
import { useState } from 'react';
import { useAuth } from '../../utils/auth';
import axios from 'axios';

export default function VerifyUpload() {
  const { user } = useAuth();
  const [files, setFiles] = useState({});
  const [licenseNo, setLicenseNo] = useState('');

  const handleFileChange = (e, type) => {
    setFiles({ ...files, [type]: e.target.files[0] });
  };

  const handleAutoVerify = async () => {
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/pharmacy/verify-auto`, { licenseNo }, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      alert('Auto-verification successful!');
      window.location.reload();
    } catch (err) {
      alert('Auto-verification failed: ' + err.response?.data?.error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(files).forEach((type) => formData.append('documents', files[type]));

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/upload/documents`, formData, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      alert('Documents uploaded successfully!');
    } catch (err) {
      alert('Upload failed: ' + err.response?.data?.error);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Upload Verification Documents</h1>
      <input
        type="text"
        value={licenseNo}
        onChange={(e) => setLicenseNo(e.target.value)}
        placeholder="EFDA License Number"
        className="w-full p-2 mb-4 border rounded"
      />
      <button onClick={handleAutoVerify} className="w-full bg-green-500 text-white p-2 mb-4 rounded">Auto-Verify License</button>
      {user.role === 'supplier' ? (
        <>
          <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => handleFileChange(e, 'efda_license')} className="mb-4" />
          <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => handleFileChange(e, 'tin')} className="mb-4" />
        </>
      ) : (
        <>
          <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => handleFileChange(e, 'pharmacy_license')} className="mb-4" />
          <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => handleFileChange(e, 'pharmacist_id')} className="mb-4" />
        </>
      )}
      <button onClick={handleSubmit} className="w-full bg-blue-500 text-white p-2 rounded">Submit Documents</button>
    </div>
  );
}