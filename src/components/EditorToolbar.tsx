import React from 'react';

interface EditorToolbarProps {
    onAddCube: () => void;
    onAddSphere: () => void;
    onReset: () => void;
}

const EditorToolbar: React.FC<EditorToolbarProps> = ({ onAddCube, onAddSphere, onReset }) => {
    return (
        <div className="absolute top-4 left-4 flex gap-2 p-2 bg-neutral-900/80 backdrop-blur-md rounded-lg border border-neutral-700 shadow-xl z-10 text-white">
            <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-neutral-400 uppercase px-1">Add Objects</span>
                <div className="flex gap-2">
                    <button
                        onClick={onAddCube}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-sm font-medium transition-colors"
                    >
                        + Cube
                    </button>
                    <button
                        onClick={onAddSphere}
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-sm font-medium transition-colors"
                    >
                        + Sphere
                    </button>
                </div>
            </div>

            <div className="w-px bg-neutral-700 mx-1"></div>

            <div className="flex flex-col gap-1 justify-center">
                <button
                    onClick={onReset}
                    className="px-3 py-1.5 bg-red-600/80 hover:bg-red-500 rounded text-sm font-medium transition-colors"
                >
                    Reset
                </button>
            </div>
        </div>
    );
};

export default EditorToolbar;
