"use client";
import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useState } from "react";

const NFCWriter = () => {
  const [scannedURL, setScannedURL] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const qrScanner = new Html5QrcodeScanner("qr-scanner", { fps: 10, qrbox: 250 });
    qrScanner.render(
      (decodedText) => {
        
        setScannedURL((decodedText.split("&")[0]));
        qrScanner.clear();
        setMessage("QR code scanned successfully!");
      },
      (error) => console.warn("QR scanning error:", error)
    );
  }, []);

  const writeToNfc = async () => {
    if (!scannedURL) {
      setMessage("No URL to write. Please scan a QR code first.");
      return;
    }

    if ("NDEFReader" in window) {
      try {
        const ndef = new NDEFReader();
        await ndef.write({ records: [{ recordType: "url", data: scannedURL }] });
        setMessage("URL written to NFC tag successfully!");
      } catch (error) {
        console.error("Error writing to NFC:", error);
        setMessage("Failed to write to NFC tag.");
      }
    } else {
      setMessage("NFC is not supported on this device/browser.");
    }
  };

  return (
    <div className="flex  flex-col min-h-screen justify-center items-center bg-white ">
      <h1 className="text-black text-3xl">NFC Writer</h1>
      <div className="text-black" id="qr-scanner" style={{ width: "300px" }}></div>
      {scannedURL && <p className="text-black">Scanned URL: {scannedURL}</p>}
      <button className="p-4 border-2 m-2 text-black border-black" onClick={writeToNfc}>Write URL to NFC Tag</button>
      {message && <p className="text-red-600">{message}</p>}
    </div>
  );
};

export default NFCWriter;