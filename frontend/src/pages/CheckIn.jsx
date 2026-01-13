import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkinService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';

const CheckIn = () => {
  const { user } = useAuth();
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateQR = async () => {
    setLoading(true);
    try {
      const response = await checkinService.generateQR();
      setQrCode(response.data.qr_code);
    } catch (error) {
      console.error('Error generating QR:', error);
      alert('Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  };

  const downloadBadge = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await checkinService.generateBadge(user.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `badge-${user.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating badge:', error);
      alert('Failed to generate badge PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Check-in & Badge</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold mb-4">QR Code</h2>
          <p className="text-gray-600 mb-4">
            Generate your QR code for conference check-in.
          </p>
          <Button onClick={generateQR} disabled={loading}>
            {loading ? 'Generating...' : 'Generate QR Code'}
          </Button>

          {qrCode && (
            <div className="mt-6 text-center">
              <img
                src={qrCode}
                alt="QR Code"
                className="mx-auto border-4 border-gray-200 rounded-lg p-4"
              />
              <p className="text-sm text-gray-500 mt-2">
                Show this QR code at the check-in desk
              </p>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-semibold mb-4">Conference Badge</h2>
          <p className="text-gray-600 mb-4">
            Download your personalized conference badge as PDF.
          </p>
          {user && (
            <div className="mb-4 p-4 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">
                <strong>Name:</strong> {user.name}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Role:</strong> {user.role}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Ticket:</strong> Standard
              </p>
            </div>
          )}
          <Button onClick={downloadBadge} disabled={loading} className="w-full">
            {loading ? 'Generating PDF...' : 'Download Badge PDF'}
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default CheckIn;

