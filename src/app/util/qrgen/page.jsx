"use client";
import { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import * as htmlToImage from 'html-to-image';

export default function Qrgen() {
  const [inputValue, setInputValue] = useState('');
  const [qrValue, setQrValue] = useState('');
  const qrRef = useRef(null);

  const handleGenerateQR = () => {
    setQrValue(inputValue);
  };

  const handleDownloadQR = () => {
    if (qrRef.current) {
      htmlToImage.toPng(qrRef.current)
        .then((dataUrl) => {
          const link = document.createElement('a');
          link.download = 'qr-code.png';
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error('Failed to download image:', err);
        });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
        <h1 className="text-2xl font-semibold mb-4 text-gray-700">QR Code Generator</h1>
        <input
          type="text"
          placeholder="Enter text or URL"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="w-full p-3 border rounded-lg text-lg mb-4 text-black"
        />
        <button
          onClick={handleGenerateQR}
          className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mb-4"
        >
          Generate QR Code
        </button>
        {qrValue && (
          <div className="mt-6">
            <div ref={qrRef} className="inline-block p-4 bg-gray-50 rounded-lg shadow-lg">
              <QRCodeCanvas value={qrValue} size={200} />
            </div>
            <p className="mt-4 text-gray-500">QR Code for: {qrValue}</p>
            <button
              onClick={handleDownloadQR}
              className="mt-4 p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Download QR Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
