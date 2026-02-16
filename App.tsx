
import React, { useState, useRef, useEffect } from 'react';
import { AspectRatio, VideoGenerationState } from './types';
import { generateVideo } from './services/geminiService';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBytes, setImageBytes] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState<boolean>(false);
  
  const [genState, setGenState] = useState<VideoGenerationState>({
    isGenerating: false,
    progress: 0,
    statusMessage: '',
    error: null,
    videoUrl: null
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkKey = async () => {
      try {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } catch (err) {
        console.error("Error check key:", err);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    } catch (err) {
      console.error("Error open selector:", err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        setImageBytes(base64.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageBytes(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!prompt && !imageBytes) {
      setGenState(prev => ({ ...prev, error: "Masukkan ide visual atau gambar dulu bos!" }));
      return;
    }

    setGenState({
      isGenerating: true,
      progress: 0,
      statusMessage: "Menginisialisasi Engine GENOVAVID...",
      error: null,
      videoUrl: null
    });

    try {
      const videoUrl = await generateVideo(
        prompt,
        aspectRatio,
        '720p',
        imageBytes || undefined,
        (msg) => setGenState(prev => ({ ...prev, statusMessage: msg }))
      );
      setGenState(prev => ({
        ...prev,
        isGenerating: false,
        videoUrl: videoUrl,
        statusMessage: "Karya siap dinikmati!"
      }));
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("API Key tidak valid") || err.message?.includes("Requested entity was not found")) {
        setHasKey(false);
      }
      setGenState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || "Aduh, sistem lagi capek. Coba lagi ya."
      }));
    }
  };

  const AttractiveLogo = () => (
    <div className="flex items-center gap-2 select-none group cursor-pointer">
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg blur opacity-25 group-hover:opacity-60 transition duration-500"></div>
        <div className="relative w-8 h-8 bg-black rounded-lg border border-white/10 flex items-center justify-center overflow-hidden glass">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/30 to-transparent"></div>
          <i className="fa-solid fa-bolt text-indigo-400 text-sm logo-glow group-hover:scale-110 transition-transform"></i>
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-md font-black tracking-tighter text-white font-heading">GENOVAVID</span>
        <span className="text-[7px] font-bold text-indigo-400 tracking-[0.2em] uppercase -mt-0.5">
          STUDIO <span className="text-gray-600 ml-0.5">BY akuRSK</span>
        </span>
      </div>
    </div>
  );

  const ControlPanel = () => (
    <div className="flex flex-col gap-6">
      {/* Reference Image */}
      <div className="space-y-2">
        <h3 className="text-[8px] font-black text-gray-500 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
          <i className="fa-solid fa-image text-indigo-500/70"></i> Referensi Visual
        </h3>
        <div className="space-y-2">
          {!imagePreview ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/5 rounded-xl p-4 text-center glass-hover cursor-pointer transition-all group bg-white/[0.01]"
            >
              <i className="fa-solid fa-cloud-arrow-up text-gray-700 group-hover:text-indigo-400 mb-1 block text-md"></i>
              <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest">Upload Foto</span>
            </div>
          ) : (
            <div className="relative group rounded-xl overflow-hidden border border-white/10 aspect-video shadow-md">
              <img src={imagePreview} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button onClick={clearImage} className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center text-white text-[8px] hover:scale-110 transition-transform">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>
          )}
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
        </div>
      </div>

      {/* Prompt Section */}
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-[8px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
            <i className="fa-solid fa-terminal text-indigo-500/70"></i> Deskripsi Script
          </h3>
          <div className="flex gap-1.5">
            <button 
              onClick={() => navigator.clipboard.readText().then(text => setPrompt(text))}
              className="text-[7px] font-bold text-gray-600 hover:text-white uppercase p-1"
              title="Paste"
            >
              <i className="fa-solid fa-paste"></i>
            </button>
            <button 
              onClick={() => setPrompt('')}
              className="text-[7px] font-bold text-gray-600 hover:text-red-400 uppercase p-1"
              title="Clear"
            >
              <i className="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
        
        <div className="relative group select-text">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Apa yang ingin Anda render?"
            className="w-full h-28 glass rounded-xl p-3 text-[11px] font-medium outline-none border border-white/5 focus:border-indigo-500 transition-all resize-none custom-scrollbar placeholder:text-gray-800 select-text"
            style={{ WebkitUserSelect: 'text', userSelect: 'text' }}
          />
        </div>
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-2">
        <h3 className="text-[8px] font-black text-gray-500 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
          <i className="fa-solid fa-expand text-indigo-500/70"></i> Dimensi Layout
        </h3>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/5">
          <button 
            onClick={() => setAspectRatio('16:9')} 
            className={`py-2 rounded-lg text-[9px] font-black transition-all ${aspectRatio === '16:9' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:text-white'}`}
          >
            16:9
          </button>
          <button 
            onClick={() => setAspectRatio('9:16')} 
            className={`py-2 rounded-lg text-[9px] font-black transition-all ${aspectRatio === '9:16' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:text-white'}`}
          >
            9:16
          </button>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={handleGenerate}
        disabled={genState.isGenerating}
        className={`w-full py-4 rounded-xl font-black text-[10px] tracking-widest uppercase flex items-center justify-center gap-2 transition-all shadow-lg ${
          genState.isGenerating 
          ? 'bg-gray-900 text-gray-600 cursor-not-allowed' 
          : 'bg-white text-black hover:bg-indigo-50 transform hover:-translate-y-0.5 active:translate-y-0'
        }`}
      >
        {genState.isGenerating ? (
          <>
            <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
            RENDERING...
          </>
        ) : (
          <>
            <i className="fa-solid fa-wand-magic-sparkles text-indigo-600"></i>
            GENERATE VIDEO
          </>
        )}
      </button>
    </div>
  );

  if (!hasKey) {
    return (
      <div className="min-h-screen h-screen gradient-bg flex items-center justify-center p-6 overflow-hidden">
        <div className="glass max-w-sm w-full p-8 rounded-[2rem] text-center space-y-6 border border-white/10 shadow-2xl relative overflow-hidden">
          <AttractiveLogo />
          <div className="space-y-2">
            <h2 className="text-lg font-black text-white font-heading uppercase tracking-wide">Aktivasi Studio</h2>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              Hubungkan API Key Google Cloud (Paid Project) untuk akses penuh ke Veo 3.1.
            </p>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-indigo-400 text-[9px] font-bold hover:underline block mt-1"
            >
              Learn more about billing
            </a>
          </div>
          <button
            onClick={handleSelectKey}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02] active:scale-[0.98] text-white rounded-xl font-black text-[10px] shadow-xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
          >
            <i className="fa-solid fa-key"></i>
            Hubungkan API Key
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen gradient-bg flex flex-col md:flex-row overflow-hidden select-none">
      {/* Sidebar - Desktop Only Layout */}
      <aside className="hidden md:flex md:w-80 glass border-r border-white/5 flex-col h-full overflow-hidden shrink-0">
        <div className="p-6 flex-shrink-0">
          <AttractiveLogo />
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <ControlPanel />
        </div>
        <div className="p-6 border-t border-white/5 space-y-3 flex-shrink-0 bg-black/20">
          <button 
            onClick={handleSelectKey}
            className="w-full py-2 glass glass-hover rounded-lg text-[7px] font-black tracking-[0.1em] uppercase text-gray-600 hover:text-white flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-key"></i> GANTI API KEY
          </button>
          <div className="flex justify-center gap-3">
             <span className="text-[7px] font-bold text-green-500 uppercase flex items-center gap-1">
               <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></span> PAID ACTIVE
             </span>
             <span className="text-[7px] font-bold text-indigo-400/60 uppercase tracking-widest">VEO 3.1 PRO</span>
          </div>
        </div>
      </aside>

      {/* Mobile & Main Content Scrollable Area */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar relative">
        {/* Mobile Header */}
        <header className="md:hidden glass border-b border-white/5 p-4 flex items-center justify-between sticky top-0 z-30">
          <AttractiveLogo />
          <div className="flex items-center gap-2">
             <span className="text-[7px] font-black text-green-500 uppercase px-2 py-1 bg-green-500/10 rounded-full border border-green-500/20">PAID</span>
          </div>
        </header>

        <div className="p-4 md:p-8 flex flex-col gap-6 max-w-6xl mx-auto w-full">
          {/* Mobile-only Controls at the Top */}
          <div className="md:hidden glass p-6 rounded-[2rem] border border-white/5 shadow-xl">
             <ControlPanel />
          </div>

          {/* Main Video Area */}
          <div className="glass rounded-[2rem] overflow-hidden min-h-[300px] md:min-h-[500px] flex flex-col relative border border-white/5 shadow-2xl bg-black/10">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
               <span className="text-[10vw] font-black italic tracking-tighter uppercase select-none font-heading leading-none">GENOVAVID</span>
            </div>

            {genState.isGenerating ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-6 animate-in fade-in duration-500 z-10">
                <div className="relative">
                  <div className="w-28 h-28 rounded-full border border-indigo-500/10 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <i className="fa-solid fa-film text-2xl text-indigo-400 animate-pulse"></i>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black italic animated-gradient-text uppercase font-heading tracking-tight">RENDERING...</h3>
                  <p className="text-gray-500 text-[10px] font-bold tracking-[0.2em] uppercase animate-pulse max-w-xs mx-auto">{genState.statusMessage}</p>
                </div>
              </div>
            ) : genState.videoUrl ? (
              <div className="flex-1 flex flex-col animate-in zoom-in-95 duration-500 z-10 overflow-hidden">
                <div className="flex-1 bg-black flex items-center justify-center group relative p-2 md:p-4">
                  <video 
                    src={genState.videoUrl} 
                    controls 
                    autoPlay 
                    loop 
                    className={`max-w-full max-h-full rounded-xl shadow-2xl ${aspectRatio === '9:16' ? 'aspect-[9/16] h-full' : 'aspect-video w-full'}`}
                  />
                </div>
                <div className="p-6 glass border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-lg shrink-0">
                      <i className="fa-solid fa-circle-check text-2xl"></i>
                    </div>
                    <div>
                      <p className="text-[12px] font-black uppercase tracking-widest text-white leading-tight">MASTERPIECE COMPLETED</p>
                      <p className="text-[9px] font-bold text-gray-600 uppercase tracking-[0.2em] mt-1">VEO 3.1 &bull; {aspectRatio} &bull; HIGH DEFINITION</p>
                    </div>
                  </div>
                  <a 
                    href={genState.videoUrl} 
                    download={`GENOVAVID_${Date.now()}.mp4`}
                    className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3.5 bg-white text-black hover:bg-indigo-50 rounded-2xl text-[10px] font-black transition-all shadow-lg hover:scale-[1.03] active:scale-95 uppercase tracking-widest"
                  >
                    <i className="fa-solid fa-download text-lg"></i>
                    SAVE TO GALLERY
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-6 opacity-30 z-10">
                <div className="relative">
                   <div className="w-24 h-24 rounded-[2rem] border-2 border-dashed border-white/10 flex items-center justify-center rotate-3">
                      <i className="fa-solid fa-clapperboard text-4xl -rotate-3"></i>
                   </div>
                   <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 border border-indigo-500/30">
                      <i className="fa-solid fa-sparkles text-sm"></i>
                   </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-black text-white uppercase tracking-[0.15em] font-heading">Studio Canvas</h3>
                  <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.25em] max-w-sm mx-auto italic leading-relaxed">
                    Imajinasi Anda akan dirender di sini. Selesaikan konfigurasi di panel kontrol untuk memulai.
                  </p>
                </div>
              </div>
            )}

            {genState.error && (
              <div className="absolute top-6 left-6 right-6 p-4 bg-red-500/10 backdrop-blur-3xl border border-red-500/20 rounded-2xl text-red-400 text-[11px] font-bold flex items-center gap-4 animate-in fade-in slide-in-from-top-4 z-30">
                <i className="fa-solid fa-triangle-exclamation text-xl"></i>
                <p className="flex-1">{genState.error}</p>
                <button onClick={() => setGenState(s => ({...s, error: null}))} className="w-8 h-8 rounded-full hover:bg-red-500/20 flex items-center justify-center transition-colors">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            )}
          </div>

          {/* Footer for Mobile (Optional extra settings) */}
          <footer className="md:hidden flex flex-col items-center gap-4 py-6 opacity-40">
            <button onClick={handleSelectKey} className="text-[9px] font-bold uppercase tracking-widest text-gray-500 hover:text-white transition-colors">
              <i className="fa-solid fa-key mr-2"></i> Manage API Access
            </button>
            <p className="text-[8px] font-bold text-white/50 uppercase tracking-[0.3em]">Developed by akuRSK &bull; VEO 3.1 ENGINE</p>
          </footer>
        </div>
      </main>
    </div>
  );
};

export default App;
