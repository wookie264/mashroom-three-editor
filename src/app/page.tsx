'use client';

import dynamic from 'next/dynamic';

const EditorCanvas = dynamic(() => import('@/components/EditorCanvas'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-black flex items-center justify-center text-white">Loading Editor...</div>
});

import EditorErrorBoundary from '@/components/EditorErrorBoundary';

export default function Home() {
  return (
    <main style={{ width: '100vw', height: '100vh', padding: 0, margin: 0, overflow: 'hidden' }}>
      <EditorErrorBoundary>
        <EditorCanvas />
      </EditorErrorBoundary>
    </main>
  );
}
