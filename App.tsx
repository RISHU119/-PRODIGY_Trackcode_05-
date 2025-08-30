
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { CalorieResult } from './components/CalorieResult';
import { Loader } from './components/Loader';
import { Welcome } from './components/Welcome';
import { analyzeImageForCalories } from './services/geminiService';
import type { CalorieResponse } from './types';
import { GemIcon } from './components/icons/GemIcon';

const App: React.FC = () => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [calorieData, setCalorieData] = useState<CalorieResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setCalorieData(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Image = (reader.result as string).split(',')[1];
      setImagePreview(reader.result as string);
      try {
        const result = await analyzeImageForCalories(base64Image);
        setCalorieData(result);
      } catch (err) {
        console.error(err);
        setError('Sorry, I couldn\'t analyze that image. Please try another one.');
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
        setError('Failed to read the image file.');
        setIsLoading(false);
    }
  }, []);

  const handleReset = () => {
    setImagePreview(null);
    setCalorieData(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-base-100 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="w-full">
            <h2 className="text-2xl font-bold mb-4 text-brand-primary">Upload Your Food Image</h2>
            <ImageUploader onImageUpload={handleImageUpload} imagePreview={imagePreview} isProcessing={isLoading} onReset={handleReset}/>
          </div>
          <div className="w-full">
             <h2 className="text-2xl font-bold mb-4 text-white">Analysis Result</h2>
            <div className="bg-base-200 rounded-2xl shadow-lg p-6 min-h-[300px] flex flex-col justify-center transition-all duration-300">
              {isLoading && <Loader />}
              {error && (
                 <div className="text-center text-red-400">
                    <p className="font-semibold">An Error Occurred</p>
                    <p>{error}</p>
                 </div>
              )}
              {!isLoading && !error && !calorieData && <Welcome />}
              {!isLoading && !error && calorieData && <CalorieResult data={calorieData} />}
            </div>
          </div>
        </div>

        <footer className="text-center mt-16 text-gray-500 text-sm">
            <p className="flex items-center justify-center gap-2">
                Powered by Google Gemini
                <GemIcon />
            </p>
            <p className="mt-1">Calorie estimates are for informational purposes only. Consult a professional for dietary advice.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
