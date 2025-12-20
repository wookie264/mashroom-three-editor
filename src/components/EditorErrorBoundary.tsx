'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
}

class EditorErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(_: Error): State {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error in Editor:", error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="w-full h-full flex items-center justify-center bg-red-900 text-white p-4">
                    <div className="text-center">
                        <h2 className="text-xl font-bold mb-2">Editor Error</h2>
                        <p className="mb-4">Something went wrong with the 3D view.</p>
                        <button
                            className="px-4 py-2 bg-white text-red-900 rounded font-semibold"
                            onClick={() => window.location.reload()}
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default EditorErrorBoundary;
