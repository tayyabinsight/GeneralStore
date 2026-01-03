import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { FiX } from 'react-icons/fi';

const BarcodeScanner = ({ onScan, onClose }) => {
  const [manualInput, setManualInput] = useState('');
  const scannerRef = useRef(null);
  const html5QrcodeRef = useRef(null);

  useEffect(() => {
    const startScanner = async () => {
      try {
        html5QrcodeRef.current = new Html5Qrcode('barcode-scanner');
        
        await html5QrcodeRef.current.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          (decodedText) => {
            onScan(decodedText);
            stopScanner();
          }
        );
      } catch (error) {
        console.error('Error starting scanner:', error);
      }
    };

    startScanner();

    return () => {
      stopScanner();
    };
  }, []);

  const stopScanner = () => {
    if (html5QrcodeRef.current?.isScanning) {
      html5QrcodeRef.current.stop().catch(console.error);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualInput.trim()) {
      onScan(manualInput.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Scan Barcode</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <FiX size={24} />
          </button>
        </div>

        <div id="barcode-scanner" className="w-full mb-4"></div>

        <div className="border-t pt-4">
          <p className="text-sm text-gray-600 mb-2">Or enter barcode manually:</p>
          <form onSubmit={handleManualSubmit} className="flex space-x-2">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Enter barcode..."
              className="input flex-1"
              autoFocus
            />
            <button type="submit" className="btn btn-primary">
              Submit
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BarcodeScanner;
