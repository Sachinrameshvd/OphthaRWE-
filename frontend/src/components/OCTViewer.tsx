import React, { useState, useRef, useCallback } from 'react';

interface Props {
    imageUrl: string;
    label: string;
    analyzed?: boolean;
}

const OCTViewer: React.FC<Props> = ({ imageUrl, label, analyzed }) => {
    const [zoom, setZoom] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [dragging, setDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0 });
    const posStart = useRef({ x: 0, y: 0 });

    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.preventDefault();
        setZoom(prev => Math.max(0.5, Math.min(5, prev - e.deltaY * 0.001)));
    }, []);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        setDragging(true);
        dragStart.current = { x: e.clientX, y: e.clientY };
        posStart.current = { ...position };
    }, [position]);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!dragging) return;
        setPosition({
            x: posStart.current.x + (e.clientX - dragStart.current.x),
            y: posStart.current.y + (e.clientY - dragStart.current.y),
        });
    }, [dragging]);

    const handleMouseUp = useCallback(() => {
        setDragging(false);
    }, []);

    const resetView = () => {
        setZoom(1);
        setPosition({ x: 0, y: 0 });
    };

    return (
        <div className="rounded-xl overflow-hidden bg-gray-900 border border-gray-700/50">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-gray-800/50">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-300">{label}</span>
                    {analyzed && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                            ✓ AI ANALYZED
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setZoom(prev => Math.min(5, prev + 0.5))}
                        className="w-7 h-7 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 text-xs font-bold flex items-center justify-center"
                    >+</button>
                    <span className="text-xs text-gray-400 w-12 text-center">{(zoom * 100).toFixed(0)}%</span>
                    <button
                        onClick={() => setZoom(prev => Math.max(0.5, prev - 0.5))}
                        className="w-7 h-7 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 text-xs font-bold flex items-center justify-center"
                    >−</button>
                    <button
                        onClick={resetView}
                        className="px-2 h-7 rounded bg-gray-700 text-gray-400 hover:bg-gray-600 text-xs"
                    >Reset</button>
                </div>
            </div>

            {/* Image viewport */}
            <div
                className="relative h-52 overflow-hidden cursor-grab active:cursor-grabbing select-none"
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                <img
                    src={imageUrl}
                    alt={label}
                    className="absolute top-1/2 left-1/2 max-w-none pointer-events-none transition-transform duration-100"
                    style={{
                        transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px)) scale(${zoom})`,
                    }}
                    draggable={false}
                />

                {/* Scan line animation for analyzed images */}
                {analyzed && (
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent opacity-50 animate-pulse" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default OCTViewer;
