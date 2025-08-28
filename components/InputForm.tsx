import React, { useState } from 'react';
import { LOGO_STYLES } from '../constants';
import { LogoStyle } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface InputFormProps {
  onGenerate: (brandName: string, description: string, styles: LogoStyle[]) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading }) => {
  const [brandName, setBrandName] = useState('AmbursaTech');
  const [description, setDescription] = useState('A vibrant tech community for developers');
  const [selectedStyles, setSelectedStyles] = useState<LogoStyle[]>([LogoStyle.WORDMARK, LogoStyle.ABSTRACT]);

  const handleStyleToggle = (style: LogoStyle) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (brandName && description && selectedStyles.length > 0) {
      onGenerate(brandName, description, selectedStyles);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="brandName" className="block text-sm font-medium text-gray-300 mb-1">
            Brand Name
          </label>
          <input
            type="text"
            id="brandName"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="e.g., Quillify"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">
            What's your business about?
          </label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="e.g., An AI-powered writing assistant"
            required
          />
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">Logo Styles</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LOGO_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => handleStyleToggle(style)}
                className={`px-3 py-2 text-sm rounded-md transition-colors duration-200 ${
                  selectedStyles.includes(style)
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 px-4 rounded-md shadow-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? <LoadingSpinner /> : null}
          {isLoading ? 'Generating Ideas...' : 'Generate Logo Ideas'}
        </button>
      </form>
    </div>
  );
};

export default InputForm;
