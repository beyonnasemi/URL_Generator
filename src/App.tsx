/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Link as LinkIcon, Loader2, Sun, Moon } from 'lucide-react';

export default function App() {
  const [longUrl, setLongUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const shortenUrl = async () => {
    if (!longUrl.trim()) {
      setError('URL을 입력해주세요.');
      return;
    }

    let urlToShorten = longUrl.trim();
    if (!urlToShorten.toLowerCase().startsWith('http://') && !urlToShorten.toLowerCase().startsWith('https://')) {
      urlToShorten = 'https://' + urlToShorten;
    }

    if (urlToShorten.toLowerCase() === 'q') {
      window.close();
      setError('프로그램을 종료합니다. 창을 닫아주세요.');
      return;
    }

    try {
      new URL(urlToShorten);
    } catch {
      setError('올바른 URL 형식이 아닙니다. (예: google.com)');
      return;
    }

    setLoading(true);
    setError('');
    setShortUrl('');

    try {
      const response = await fetch(`/api/shorten?url=${encodeURIComponent(urlToShorten)}`);
      if (!response.ok) throw new Error('Failed to shorten URL');
      const data = await response.json();
      setShortUrl(data.shortUrl);
    } catch (err) {
      console.error('URL shortening error:', err);
      setError('인터넷 연결을 확인하거나 URL을 다시 확인해주세요.');
    } finally {
      setLoading(false);
    }
  };

  const downloadQr = () => {
    if (!qrRef.current) return;
    const svg = qrRef.current.querySelector('svg');
    if (!svg) return;

    const canvas = document.createElement('canvas');
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const img = new Image();
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = darkMode ? '#1f2937' : 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const png = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = png;
        a.download = 'qrcode.png';
        a.click();
      }
    };
    img.src = url;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">URL Shortener</h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        
        <div className="space-y-4">
          <input
            type="url"
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            placeholder="Enter long URL"
            className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={shortenUrl}
            disabled={loading || !longUrl}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : <LinkIcon size={18} />}
            Generate
          </button>
        </div>

        {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}

        {shortUrl && (
          <div className="mt-8 space-y-6 flex flex-col items-center">
            <div className="w-full p-4 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-between">
              <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 font-medium truncate">
                {shortUrl}
              </a>
            </div>
            
            <div ref={qrRef} className="p-4 bg-white dark:bg-white border border-gray-200 dark:border-gray-600 rounded-xl">
              <QRCodeSVG value={shortUrl} size={200} />
            </div>

            <button
              onClick={downloadQr}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium"
            >
              <Download size={18} />
              Download QR Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
