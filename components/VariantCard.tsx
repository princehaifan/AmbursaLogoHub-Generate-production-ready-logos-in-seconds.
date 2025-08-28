import React from 'react';
import type { Variant } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface VariantCardProps {
  variant: Variant;
  onGenerate: (variant: Variant) => void;
  isLoading: boolean;
}

const VariantCard: React.FC<VariantCardProps> = ({ variant, onGenerate, isLoading }) => {
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col h-full transform transition-transform duration-300 hover:scale-105 hover:shadow-cyan-500/20">
      <div className="p-5 flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-white">{`Logo Idea: ${variant.style}`}</h3>
          <span className="bg-cyan-900 text-cyan-300 text-xs font-semibold px-2.5 py-1 rounded-full">
            {variant.colorHint}
          </span>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed">{variant.prompt}</p>
      </div>
      <div className="p-5 bg-gray-800/50 mt-auto">
        <button
          onClick={() => onGenerate(variant)}
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 bg-gray-700 hover:bg-gray-600 text-cyan-300 font-semibold py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? <LoadingSpinner /> : null}
          {isLoading ? 'Generating...' : 'Generate'}
        </button>
      </div>
    </div>
  );
};

export default VariantCard;
