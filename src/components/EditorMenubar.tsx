import React, { useState } from 'react';

interface EditorMenubarProps {
    onAddCube: () => void;
    onAddSphere: () => void;
    onReset: () => void;
}

/**
 * A Menubar mimicking the original Three.js Editor style.
 * Theme: Dark gray, simple text, dropdowns.
 */
const EditorMenubar: React.FC<EditorMenubarProps> = ({ onAddCube, onAddSphere, onReset }) => {
    const [activeMenu, setActiveMenu] = useState<string | null>(null);

    const toggleMenu = (menu: string) => {
        setActiveMenu(activeMenu === menu ? null : menu);
    };

    return (
        <div className="absolute top-0 left-0 w-full h-8 bg-[#222] border-b border-[#444] flex items-center px-2 select-none z-20 text-xs text-[#888]">
            <div className="font-bold mr-4 text-white">Editor</div>

            {/* File Menu (Stub) */}
            <div className="relative group px-2 py-1 cursor-pointer hover:text-white">
                <span>File</span>
            </div>

            {/* Edit Menu (Stub) */}
            <div className="relative group px-2 py-1 cursor-pointer hover:text-white">
                <span onClick={onReset}>Clear Scene</span>
            </div>

            {/* Add Menu */}
            <div
                className="relative px-2 py-1 cursor-pointer hover:text-white"
                onMouseEnter={() => setActiveMenu('add')}
                onMouseLeave={() => setActiveMenu(null)}
            >
                <span>Add</span>
                {activeMenu === 'add' && (
                    <div className="absolute top-full left-0 w-32 bg-[#222] border border-[#444] shadow-xl flex flex-col py-1 text-[#888]">
                        <div
                            className="px-4 py-1 hover:bg-[#444] hover:text-white cursor-pointer"
                            onClick={onAddCube}
                        >
                            Box
                        </div>
                        <div
                            className="px-4 py-1 hover:bg-[#444] hover:text-white cursor-pointer"
                            onClick={onAddSphere}
                        >
                            Sphere
                        </div>
                    </div>
                )}
            </div>

            {/* Help Menu (Stub) */}
            <div className="relative ml-auto px-2 py-1 cursor-pointer hover:text-white">
                <a href="https://threejs.org/editor/" target="_blank" rel="noopener noreferrer">Original Editor</a>
            </div>
        </div>
    );
};

export default EditorMenubar;
