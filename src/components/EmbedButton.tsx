'use client';

import { useState, useEffect } from 'react';
import { getWindowOrigin } from '@/lib/utils';

interface EmbedButtonProps {
  username: string;
}

export default function EmbedButton({ username }: EmbedButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [embedUrl, setEmbedUrl] = useState('');
  const [iframeCode, setIframeCode] = useState('');

  useEffect(() => {
    // Only set the URL on the client side
    const origin = getWindowOrigin();
    if (origin) {
      const url = `${origin}/embed/${username}`;
      setEmbedUrl(url);
      setIframeCode(
        `<iframe src="${url}" width="800" height="400" frameborder="0" style="border: 1px solid #e1e4e8; border-radius: 6px;"></iframe>`
      );
    }
  }, [username]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(iframeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors duration-200 hover:bg-gray-50 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
        aria-label="Embed your contributions"
      >
        <svg
          className="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
          />
        </svg>
        Embed
      </button>

      {showModal && (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Embed Your Contributions
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                aria-label="Close embed modal"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="mb-4">
              <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">
                Copy this iframe code to embed your Figma contributions on your
                website:
              </p>
              <div className="relative">
                <label htmlFor="iframe-code" className="sr-only">
                  Iframe embed code
                </label>
                <textarea
                  id="iframe-code"
                  readOnly
                  value={iframeCode}
                  className="h-32 w-full resize-none rounded-md border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-600 dark:bg-gray-900"
                  aria-label="Iframe embed code to copy"
                />
                <button
                  onClick={copyToClipboard}
                  className="absolute top-2 right-2 rounded bg-purple-600 px-3 py-1 text-xs text-white transition-colors duration-200 hover:bg-purple-700"
                  aria-label="Copy iframe code to clipboard"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="mb-2 text-sm font-medium text-gray-900 dark:text-white">
                Preview:
              </h4>
              <div className="overflow-hidden rounded-md border border-gray-300 dark:border-gray-600">
                <iframe
                  src={embedUrl}
                  width="100%"
                  height="300"
                  frameBorder="0"
                  style={{ border: 'none' }}
                  title="Embed preview of your Figma contributions"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
