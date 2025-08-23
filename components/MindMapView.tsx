import React from 'react';
import { MindMap, MindMapNode } from '../types';
import { GitFork } from './IconComponents';

interface MindMapNodeViewProps {
  node: MindMapNode;
  level: number;
}

const NODE_COLORS = [
    'border-primary-500 bg-primary-50 dark:bg-primary-900/50',
    'border-sky-500 bg-sky-50 dark:bg-sky-900/50',
    'border-teal-500 bg-teal-50 dark:bg-teal-900/50',
    'border-amber-500 bg-amber-50 dark:bg-amber-900/50',
    'border-violet-500 bg-violet-50 dark:bg-violet-900/50',
];

const MindMapNodeView: React.FC<MindMapNodeViewProps> = ({ node, level }) => {
    const colorClass = NODE_COLORS[level % NODE_COLORS.length];
    
    return (
        <li className="relative pl-8">
            <div className="absolute left-0 top-4 w-8 h-px bg-slate-300 dark:bg-slate-700"></div> {/* Horizontal line */}
            <div className="absolute left-0 top-0 w-px h-full bg-slate-300 dark:bg-slate-700"></div> {/* Vertical line */}
            
            <div className={`relative mb-4 p-3 border-l-4 rounded-lg shadow-sm ${colorClass}`}>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{node.topic}</p>
            </div>
            {node.children && node.children.length > 0 && (
                <ul className="pl-4">
                    {node.children.map((child, index) => (
                        <MindMapNodeView key={index} node={child} level={level + 1} />
                    ))}
                </ul>
            )}
        </li>
    );
};


interface MindMapViewProps {
  mindMap: MindMap;
}

const MindMapView: React.FC<MindMapViewProps> = ({ mindMap }) => {
  if (!mindMap || !mindMap.centralTopic) {
    return <p>Mind map data is not available.</p>;
  }

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 animate-fade-in">
        <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <GitFork className="w-7 h-7" /> Mind Map 🧠
        </h2>
        <div className="flex flex-col items-start">
            {/* Central Topic */}
            <div className="relative mb-6">
                <div className="p-4 rounded-full bg-primary-500 text-white font-bold text-lg shadow-lg">
                    {mindMap.centralTopic}
                </div>
            </div>

            {/* Branches */}
            <ul className="pl-5">
                {mindMap.branches.map((branch, index) => (
                    <MindMapNodeView key={index} node={branch} level={0} />
                ))}
            </ul>
            <style>{`
                ul { list-style: none; }
                ul li::before { content: ''; }
                ul li:last-child > .absolute.left-0.top-0 { height: 1.25rem; } /* Shorten vertical line for last child */
            `}</style>
        </div>
    </div>
  );
};

export default MindMapView;