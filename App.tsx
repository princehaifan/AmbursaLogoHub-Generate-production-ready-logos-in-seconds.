import React, { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import InputForm from './components/InputForm';
import VariantGrid from './components/VariantGrid';
import ImageGallery from './components/ImageGallery';
import { generatePromptVariants, generateLogoImage, removeBackgroundImage } from './services/geminiService';
import type { Variant, GeneratedImage, LogoStyle } from './types';
import { JobStatus } from './types';

const App: React.FC = () => {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [generatedImages, setGeneratedImages] = useState<Record<string, GeneratedImage>>({});
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);
  const [imageLoadingStates, setImageLoadingStates] = useState<Record<string, boolean>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const hasGeneratedContent = variants.length > 0 || Object.keys(generatedImages).length > 0;

  const handleGeneratePrompts = useCallback(async (brandName: string, description: string, styles: LogoStyle[]) => {
    setIsLoadingPrompts(true);
    setError(null);
    setVariants([]);
    setGeneratedImages({});
    try {
      const promptVariants = await generatePromptVariants(brandName, description, styles);
      setVariants(promptVariants);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred while generating ideas.');
      console.error(err);
    } finally {
      setIsLoadingPrompts(false);
    }
  }, []);

  const handleGenerateImage = useCallback(async (variant: Variant) => {
    setImageLoadingStates((prev) => ({ ...prev, [variant.id]: true }));
    setError(null);

    // Add to gallery immediately with pending state
    setGeneratedImages((prev) => ({
      ...prev,
      [variant.id]: {
        variantId: variant.id,
        prompt: variant.prompt,
        imageUrl: '',
        status: JobStatus.GENERATING_IMAGE,
      }
    }));

    try {
      const imageUrl = await generateLogoImage(variant.prompt);
      setGeneratedImages((prev) => ({
        ...prev,
        [variant.id]: {
          ...prev[variant.id],
          imageUrl,
          status: JobStatus.IMAGE_COMPLETE,
        }
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to generate image for variant ${variant.id}.`);
      console.error(err);
      setGeneratedImages((prev) => {
          const newState = {...prev};
          delete newState[variant.id];
          return newState;
      });
    } finally {
      setImageLoadingStates((prev) => ({ ...prev, [variant.id]: false }));
    }
  }, []);

  const handleGenerateAll = useCallback(async () => {
    if (isGeneratingAll) return;
    setIsGeneratingAll(true);
    // Use Promise.all to run generations concurrently
    await Promise.all(variants.map(variant => handleGenerateImage(variant)));
    setIsGeneratingAll(false);
  }, [variants, handleGenerateImage, isGeneratingAll]);

  const handleConvertToSvg = useCallback((variantId: string) => {
    setGeneratedImages(prev => ({
      ...prev,
      [variantId]: { ...prev[variantId], status: JobStatus.CONVERTING_SVG }
    }));

    // Simulate SVG conversion
    setTimeout(() => {
      const placeholderSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" rx="10" fill="#34D399" /><text x="50" y="55" font-size="50" text-anchor="middle" fill="white" font-family="Arial, sans-serif">SVG</text></svg>`;
      const svgDataUrl = `data:image/svg+xml;base64,${btoa(placeholderSvg)}`;
      
      setGeneratedImages(prev => ({
        ...prev,
        [variantId]: { ...prev[variantId], status: JobStatus.COMPLETE, svgUrl: svgDataUrl }
      }));
    }, 2000);
  }, []);
  
  const handleRemoveBackground = useCallback(async (variantId: string) => {
    const image = generatedImages[variantId];
    if (!image || !image.imageUrl) return;

    setError(null);
    setGeneratedImages(prev => ({
      ...prev,
      [variantId]: { ...prev[variantId], status: JobStatus.REMOVING_BACKGROUND }
    }));

    try {
      const base64Data = image.imageUrl.split(',')[1];
      const newImageUrl = await removeBackgroundImage(base64Data);

      setGeneratedImages(prev => ({
        ...prev,
        [variantId]: {
          ...prev[variantId],
          imageUrl: newImageUrl,
          status: JobStatus.IMAGE_COMPLETE,
        }
      }));

    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to remove background for variant ${variantId}.`);
      console.error(err);
      // Revert status on failure
      setGeneratedImages(prev => ({
        ...prev,
        [variantId]: { ...prev[variantId], status: JobStatus.IMAGE_COMPLETE }
      }));
    }
  }, [generatedImages]);

  const handleExport = useCallback((image: GeneratedImage) => {
    if (image && image.imageUrl) {
        // In a real app, this would trigger a payment flow for non-watermarked assets.
        // Here we just simulate a download without a disruptive alert.
        const link = document.createElement('a');
        link.href = image.imageUrl;
        link.download = `${image.variantId}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  }, []);

  const imagesForGallery = useMemo(() => {
      return Object.values(generatedImages).sort((a,b) => a.variantId.localeCompare(b.variantId));
  }, [generatedImages]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-8">
              <InputForm onGenerate={handleGeneratePrompts} isLoading={isLoadingPrompts} />
            </div>
          </aside>
          
          <div className="lg:col-span-8 xl:col-span-9">
            {error && (
              <div className="bg-red-900 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6 relative" role="alert">
                <div className="flex">
                  <div className="py-1">
                    <svg className="fill-current h-6 w-6 text-red-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 17.07A10 10 0 1 1 17.07 2.93 10 10 0 0 1 2.93 17.07zM10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm-1-5a1 1 0 0 1 1-1h2a1 1 0 0 1 0 2h-2a1 1 0 0 1-1-1zm-1-4a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2H9a1 1 0 0 1-1-1z"/></svg>
                  </div>
                  <div>
                    <p className="font-bold">An error occurred</p>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="absolute top-0 bottom-0 right-0 px-4 py-3"
                  aria-label="Close"
                >
                  <svg className="fill-current h-6 w-6 text-red-300 hover:text-red-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
                </button>
              </div>
            )}

            {!hasGeneratedContent && !isLoadingPrompts && (
                 <div className="text-center py-20 px-6 bg-gray-800 rounded-lg">
                    <h2 className="text-2xl font-semibold text-gray-300">Let's create your new logo!</h2>
                    <p className="mt-2 text-gray-400">Fill in your brand details on the left to get started.</p>
                 </div>
            )}
            
            {isLoadingPrompts && (
                <div className="text-center py-20 px-6 bg-gray-800 rounded-lg">
                    <div className="flex justify-center items-center text-cyan-400">
                        <svg className="animate-spin h-10 w-10 mr-3" viewBox="0 0 24 24">
                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                    <p className="mt-4 text-gray-400">Brewing up some brilliant logo concepts...</p>
                 </div>
            )}
            
            {variants.length > 0 && Object.keys(generatedImages).length === 0 && (
                <VariantGrid 
                    variants={variants} 
                    onGenerate={handleGenerateImage}
                    onGenerateAll={handleGenerateAll}
                    loadingStates={imageLoadingStates}
                    isGeneratingAll={isGeneratingAll}
                />
            )}

            {imagesForGallery.length > 0 && (
                <ImageGallery 
                    images={imagesForGallery} 
                    onConvertToSvg={handleConvertToSvg} 
                    onExport={handleExport} 
                    onRemoveBackground={handleRemoveBackground}
                />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;