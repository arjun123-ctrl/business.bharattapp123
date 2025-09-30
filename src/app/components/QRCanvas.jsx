"use client";
import { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import * as htmlToImage from 'html-to-image';

export default function QRCanvas({url,qrname,app_name}){
    
    const qrRef = useRef(null);
    const handleDownloadQR = () => {
      if (qrRef.current) {
        htmlToImage.toPng(qrRef.current)
          .then((dataUrl) => {
            const link = document.createElement('a');
            link.download = `${qrname}-${app_name}-qr-code.png`;
            link.href = dataUrl;
            link.click();
          })
          .catch((err) => {
            console.error('Failed to download image:', err);
          });
      }
    };

    return(
      
            <div className="mt-6 flex flex-col">
              <div  className="inline-block p-4 bg-gray-50  shadow-lg">
                <QRCodeCanvas ref={qrRef} value={url} size={200} />
              </div>
              <button
                onClick={handleDownloadQR}
                className="p-3 bg-green-600 text-white  hover:bg-green-700 transition-colors"
              >
                Download
              </button>
            </div>
       
    );
}