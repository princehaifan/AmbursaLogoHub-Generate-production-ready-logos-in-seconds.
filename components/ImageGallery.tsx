import React from 'react';
import { GeneratedImage, JobStatus } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface ImageGalleryProps {
  images: GeneratedImage[];
  onConvertToSvg: (variantId: string) => void;
  onExport: (image: GeneratedImage) => void;
  onRemoveBackground: (variantId: string) => void;
}

const GeneratedImageCard: React.FC<{
  image: GeneratedImage;
  onConvertToSvg: (variantId: string) => void;
  onExport: (image: GeneratedImage) => void;
  onRemoveBackground: (variantId: string) => void;
}> = ({ image, onConvertToSvg, onExport, onRemoveBackground }) => {
  const isSvgConverting = image.status === JobStatus.CONVERTING_SVG;
  const isBgRemoving = image.status === JobStatus.REMOVING_BACKGROUND;
  const isSvgComplete = !!image.svgUrl;
  const isImageGenerated = image.status !== JobStatus.GENERATING_IMAGE && !!image.imageUrl;

  const renderStatus = () => {
    if (image.status === JobStatus.GENERATING_IMAGE) {
      return (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col justify-center items-center text-white">
          <LoadingSpinner className="w-8 h-8 mb-2" />
          <p>Generating Image...</p>
        </div>
      );
    }
     if (isSvgConverting) {
      return (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col justify-center items-center text-white">
          <LoadingSpinner className="w-8 h-8 mb-2" />
          <p>Converting to SVG...</p>
        </div>
      );
    }
    if (isBgRemoving) {
      return (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col justify-center items-center text-white">
          <LoadingSpinner className="w-8 h-8 mb-2" />
          <p>Removing Background...</p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col h-full transform transition-transform duration-300 hover:scale-105 hover:shadow-cyan-500/20">
      <div className="relative aspect-square bg-white flex items-center justify-center p-4">
        {image.imageUrl ? <img src={image.imageUrl} alt={image.prompt} className="max-w-full max-h-full object-contain" /> : <div className="text-gray-500">Generating...</div> }
        {renderStatus()}
      </div>
       <div className="p-4 flex-grow flex flex-col">
         <p className="text-gray-400 text-xs flex-grow leading-relaxed truncate-3-lines">{image.prompt}</p>
         <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
            {isSvgComplete ? (
              <a href={image.svgUrl} download={`${image.variantId}.svg`} className="text-center w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-2 rounded-md transition-colors duration-200 text-sm">
                Download SVG
              </a>
            ) : (
               <button onClick={() => onConvertToSvg(image.variantId)} disabled={isSvgConverting || isBgRemoving} className="w-full flex justify-center items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-2 rounded-md transition-colors duration-200 disabled:opacity-50 text-sm">
                  {isSvgConverting ? <LoadingSpinner className="w-4 h-4" /> : null}
                  {isSvgConverting ? 'Converting...' : 'Convert to SVG'}
              </button>
            )}
            <button onClick={() => onExport(image)} disabled={!isImageGenerated} className="w-full bg-gray-700 hover:bg-gray-600 text-cyan-300 font-semibold py-2 px-2 rounded-md transition-colors duration-200 text-sm disabled:opacity-50">
                Export PNG
            </button>
            <button 
              onClick={() => onRemoveBackground(image.variantId)} 
              disabled={!isImageGenerated || isBgRemoving || isSvgConverting}
              className="w-full flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-2 rounded-md transition-colors duration-200 disabled:opacity-50 text-sm"
            >
              {isBgRemoving ? <LoadingSpinner className="w-4 h-4" /> : null}
              {isBgRemoving ? 'Removing...' : 'Remove BG'}
            </button>
         </div>
      </div>
    </div>
  );
};


const ImageGallery: React.FC<ImageGalleryProps> = ({ images, onConvertToSvg, onExport, onRemoveBackground }) => {
  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-white">Your Logos</h2>
        <p className="text-gray-400 mt-1">Review your generated logos. Convert to SVG for a scalable, production-ready asset.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {images.map((image) => (
          <GeneratedImageCard
            key={image.variantId}
            image={image}
            onConvertToSvg={onConvertToSvg}
            onExport={onExport}
            onRemoveBackground={onRemoveBackground}
          />
        ))}
      </div>
    </div>
  );
};

export default ImageGallery;