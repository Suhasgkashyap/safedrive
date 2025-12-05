// QR Debug Helper - Remove this file after QR code is working
import { useState } from 'react';

export default function QRDebugHelper() {
  const [testPaths] = useState([
    '/payment-qr.png',
    './payment-qr.png',
    '../public/payment-qr.png',
    'http://localhost:5173/payment-qr.png',
  ]);

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-red-500 rounded-lg p-4 shadow-xl max-w-md z-50">
      <h3 className="font-bold text-red-600 mb-2">QR Debug Helper</h3>
      <p className="text-xs text-gray-600 mb-3">Testing different paths for your QR code:</p>
      
      <div className="space-y-2">
        {testPaths.map((path, index) => (
          <div key={index} className="border rounded p-2">
            <p className="text-xs font-mono text-gray-700 mb-1">{path}</p>
            <img 
              src={path} 
              alt={`Test ${index + 1}`}
              className="w-20 h-20 object-contain border"
              onLoad={() => console.log(`✅ SUCCESS: ${path}`)}
              onError={() => console.log(`❌ FAILED: ${path}`)}
            />
          </div>
        ))}
      </div>
      
      <p className="text-xs text-gray-500 mt-3">
        Check browser console (F12) to see which path works!
      </p>
    </div>
  );
}
