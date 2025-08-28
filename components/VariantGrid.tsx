import React from 'react';
import type { Variant } from '../types';
import VariantCard from './VariantCard';
import LoadingSpinner from './LoadingSpinner';

interface VariantGridProps {
  variants: Variant[];
  onGenerate: (variant: Variant) => void;
  onGenerateAll: () => void;
  loadingStates: Record<string, boolean>;
  isGeneratingAll: boolean;
}

const VariantGrid: React.FC<VariantGridProps> = ({
  variants,
  onGenerate,
  onGenerateAll,
  loadingStates,
  isGeneratingAll
}) => {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white">Generated Ideas</h2>
        <button
          onClick={onGenerateAll}
          disabled={isGeneratingAll}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold py-2 px-5 rounded-md shadow-lg hover:from-indigo-600 hover:to-purple-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGeneratingAll && <LoadingSpinner />}
          {isGeneratingAll ? 'Generating All...' : 'Generate All'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {variants.map((variant) => (
          <VariantCard
            key={variant.id}
            variant={variant}
            onGenerate={onGenerate}
            isLoading={loadingStates[variant.id] || false}
          />
        ))}
      </div>
    </div>
  );
};

export default VariantGrid;
