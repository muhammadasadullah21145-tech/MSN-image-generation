
import React, { useState, useCallback, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import ImageCard from './components/ImageCard';
import { geminiService } from './services/geminiService';
import { GeneratedImage, AspectRatio, GenerationState } from './types';
import { ASPECT_RATIOS, LOADING_MESSAGES } from './constants';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [status, setStatus] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    currentImage: null,
  });
  
  const [loadingMessageIdx, setLoadingMessageIdx] = useState(0);
  const [editingImage, setEditingImage] = useState<string | null>(null);
  const [editFileMime, setEditFileMime] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cycling loading messages
  useEffect(() => {
    let interval: any;
    if (status.isGenerating) {
      interval = setInterval(() => {
        setLoadingMessageIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 3000);
    } else {
      setLoadingMessageIdx(0);
    }
    return () => clearInterval(interval);
  }, [status.isGenerating]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || status.isGenerating) return;

    setStatus({ isGenerating: true, error: null, currentImage: null });

    try {
      let imageUrl: string;
      if (editingImage) {
        imageUrl = await geminiService.editImage(editingImage, editFileMime, prompt);
      } else {
        imageUrl = await geminiService.generateImage(prompt, aspectRatio);
      }

      const newImage: GeneratedImage = {
        id: Math.random().toString(36).substring(7),
        url: imageUrl,
        prompt: prompt,
        timestamp: Date.now(),
        aspectRatio: aspectRatio,
      };

      setHistory((prev) => [newImage, ...prev]);
      setStatus({ isGenerating: false, error: null, currentImage: imageUrl });
      
      // If we were editing, clear it after success or keep it for iterative edits?
      // Let's keep it to allow "refining" but clear the prompt?
      // For now, let's keep everything to allow iterative edits.
    } catch (err: any) {
      console.error(err);
      setStatus({ isGenerating: false, error: err.message || 'Generation failed', currentImage: null });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setEditingImage(reader.result as string);
      setEditFileMime(file.type);
    };
    reader.readAsDataURL(file);
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearEdit = () => {
    setEditingImage(null);
    setEditFileMime('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const surpriseMe = () => {
    const prompts = [
      "A futuristic cityscape floating in neon-tinted clouds",
      "A tiny dragon made of faceted crystal sleeping on a gold coin",
      "Macro photography of a raindrop reflecting an entire galaxy",
      "Surreal oil painting of a clock melting over a giant sunflower",
      "Hyper-realistic portrait of a cyborg explorer on a red desert planet",
      "Isometric 3D render of a cozy woodland cottage during winter",
      "Cyberpunk street market in the style of Studio Ghibli"
    ];
    setPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Sidebar Controls */}
        <div className="lg:col-span-4 space-y-8">
          <section className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl sticky top-24">
            <h2 className="text-xl font-bold font-heading mb-6 flex items-center gap-2">
              <span className="w-2 h-6 bg-yellow-500 rounded-full block"></span>
              Generator
            </h2>

            <div className="space-y-6">
              {/* Image Input/Upload */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Input Mode</label>
                {!editingImage ? (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-4 border-2 border-dashed border-neutral-800 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all text-neutral-400 hover:text-yellow-500 group"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 002-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm font-medium">Upload Image to Edit</span>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                      accept="image/*"
                    />
                  </button>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden border border-neutral-700 bg-neutral-800">
                    <img src={editingImage} alt="Preview" className="w-full h-40 object-cover opacity-60" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                      <span className="text-xs font-bold text-white mb-2">Editing Reference</span>
                      <button 
                        onClick={clearEdit}
                        className="px-3 py-1 bg-red-500/80 hover:bg-red-500 text-white text-[10px] rounded-full backdrop-blur-sm"
                      >
                        Clear Image
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Prompt Area */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Visual Prompt</label>
                  <button 
                    onClick={surpriseMe}
                    className="text-[10px] font-bold uppercase tracking-widest text-yellow-500 hover:text-yellow-400 transition-colors"
                  >
                    Surprise Me
                  </button>
                </div>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={editingImage ? "How should we modify this image?" : "What do you want to see?"}
                  className="w-full h-32 bg-neutral-950 border border-neutral-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 transition-all resize-none placeholder:text-neutral-700"
                />
              </div>

              {/* Aspect Ratio */}
              {!editingImage && (
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Aspect Ratio</label>
                  <div className="grid grid-cols-5 gap-2">
                    {ASPECT_RATIOS.map((ratio) => (
                      <button
                        key={ratio.value}
                        onClick={() => setAspectRatio(ratio.value as AspectRatio)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all border ${
                          aspectRatio === ratio.value 
                            ? 'bg-yellow-500/10 border-yellow-500 text-yellow-500' 
                            : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:border-neutral-700'
                        }`}
                        title={ratio.label}
                      >
                        {ratio.icon}
                        <span className="text-[10px] font-medium">{ratio.value}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button 
                onClick={handleGenerate}
                disabled={!prompt.trim() || status.isGenerating}
                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg ${
                  !prompt.trim() || status.isGenerating
                    ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
                    : 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-yellow-500/20 active:scale-[0.98]'
                }`}
              >
                {status.isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-3 border-black border-t-transparent rounded-full animate-spin"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                    </svg>
                    {editingImage ? 'Modify Image' : 'Generate Visual'}
                  </>
                )}
              </button>

              {status.error && (
                <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex items-start gap-3">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <p className="text-xs text-red-200 leading-relaxed">{status.error}</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Main Visual Display */}
          <section className="min-h-[500px] flex flex-col items-center justify-center bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden relative group">
            {!status.isGenerating && !status.currentImage && (
              <div className="text-center space-y-6 max-w-md p-8">
                <div className="w-20 h-20 bg-neutral-800 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-neutral-700 shadow-inner">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 002-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold font-heading">Ready for creation</h3>
                <p className="text-neutral-500 text-sm">Enter a prompt and click generate to witness the power of Gemini 2.5 Nano-Imaging. Your creation will appear here.</p>
              </div>
            )}

            {status.isGenerating && (
              <div className="flex flex-col items-center justify-center p-8 space-y-8 w-full h-full bg-neutral-950/20 backdrop-blur-sm z-10">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full border-4 border-neutral-800 border-t-yellow-500 animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="text-center space-y-2 max-w-sm">
                  <p className="text-lg font-bold font-heading text-yellow-500 tracking-wide animate-pulse">
                    {LOADING_MESSAGES[loadingMessageIdx]}
                  </p>
                  <p className="text-neutral-500 text-xs uppercase tracking-widest font-medium">Synthesizing Nano-Data</p>
                </div>
              </div>
            )}

            {!status.isGenerating && status.currentImage && (
              <div className="w-full h-full flex items-center justify-center p-4 bg-neutral-950 relative">
                <img 
                  src={status.currentImage} 
                  alt="Generated" 
                  className="max-w-full max-h-[70vh] rounded-xl shadow-2xl shadow-black ring-1 ring-neutral-800 object-contain"
                />
                
                <div className="absolute top-8 right-8 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => downloadImage(status.currentImage!, 'msn-nano-visual.png')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-full transition-transform hover:scale-105 shadow-xl"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                  <button 
                    onClick={() => {
                      setEditingImage(status.currentImage);
                      setEditFileMime('image/png');
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-transform hover:scale-105 border border-neutral-700 shadow-xl"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit This
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* History Gallery */}
          {history.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold font-heading flex items-center gap-2">
                  <span className="w-2 h-6 bg-neutral-700 rounded-full block"></span>
                  Recent Generations
                </h2>
                <button 
                  onClick={() => setHistory([])}
                  className="text-xs font-bold text-neutral-500 hover:text-white transition-colors uppercase tracking-widest"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {history.map((image) => (
                  <ImageCard 
                    key={image.id} 
                    image={image} 
                    onDownload={downloadImage}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Quick Features Section */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
            <div className="bg-neutral-900/50 p-6 rounded-3xl border border-neutral-900">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="font-bold mb-2">Ultra-Fast</h4>
              <p className="text-xs text-neutral-500 leading-relaxed">Nano Banana 2.5 is optimized for near-instant response times across all devices.</p>
            </div>
            <div className="bg-neutral-900/50 p-6 rounded-3xl border border-neutral-900">
              <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
              <h4 className="font-bold mb-2">Native Editing</h4>
              <p className="text-xs text-neutral-500 leading-relaxed">Iteratively refine your visuals by using previous generations as high-fidelity references.</p>
            </div>
            <div className="bg-neutral-900/50 p-6 rounded-3xl border border-neutral-900">
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-500 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.282a2 2 0 01-1.806 0l-.628-.282A6 6 0 007.24 14.4l-2.387.477a2 2 0 00-1.022.547l-.318.318a2 2 0 000 2.828l.635.635a2 2 0 002.828 0l.318-.318a2 2 0 011.022-.547l2.387-.477a6 6 0 013.86-.517l.628.282a2 2 0 001.806 0l.628-.282a6 6 0 013.86.517l2.387.477a2 2 0 011.022.547l.318.318a2 2 0 010 2.828l-.635.635a2 2 0 01-2.828 0l-.318-.318z" />
                </svg>
              </div>
              <h4 className="font-bold mb-2">Aspect-Aware</h4>
              <p className="text-xs text-neutral-500 leading-relaxed">Native support for all major aspect ratios from mobile-vertical to cinematic landscape.</p>
            </div>
          </section>

        </div>
      </div>
    </Layout>
  );
};

export default App;
