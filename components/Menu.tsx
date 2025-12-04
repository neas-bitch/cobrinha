import React from 'react';
import { ArenaSize, ScoreEntry } from '../types';
import JSZip from 'jszip';
import { sourceCode } from '../sourceFiles';

interface MenuProps {
  onStart: (size: ArenaSize) => void;
  scores: ScoreEntry[];
}

const Menu: React.FC<MenuProps> = ({ onStart, scores }) => {
  const [selectedSize, setSelectedSize] = React.useState<ArenaSize>(ArenaSize.MEDIUM);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      Object.entries(sourceCode).forEach(([name, content]) => {
        zip.file(name, content);
      });
      // Add the menu file itself (this current code)
      // Note: In a real environment, we'd read this dynamically, but here we rely on sourceFiles being up to date.
      
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'snake-berry-rush-source.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md p-8 bg-white/90 backdrop-blur-md rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border-4 border-pink-200">
      <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 mb-2 drop-shadow-sm tracking-tight">
        Snake Rush
      </h1>
      <p className="text-slate-500 font-bold text-lg mb-8">Pegue os morangos!</p>

      <div className="w-full mb-8">
        <label className="block text-lg font-black text-slate-700 mb-4 text-center uppercase tracking-wider">
          Tamanho do Mapa
        </label>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Pequeno', value: ArenaSize.SMALL, color: 'bg-cyan-400 hover:bg-cyan-300' },
            { label: 'Médio', value: ArenaSize.MEDIUM, color: 'bg-purple-400 hover:bg-purple-300' },
            { label: 'Grande', value: ArenaSize.LARGE, color: 'bg-pink-400 hover:bg-pink-300' },
          ].map((size) => (
            <button
              key={size.value}
              onClick={() => setSelectedSize(size.value)}
              className={`
                py-4 px-2 rounded-2xl font-bold text-base text-white shadow-md transition-all duration-200 transform
                ${
                  selectedSize === size.value
                    ? `${size.color} ring-4 ring-offset-2 ring-yellow-300 scale-110 -translate-y-1`
                    : 'bg-slate-200 text-slate-400 hover:bg-slate-300'
                }
              `}
            >
              {size.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => onStart(selectedSize)}
        className="w-full py-5 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 hover:from-yellow-300 hover:to-red-300 text-white font-black text-2xl rounded-2xl shadow-xl shadow-orange-200 transform transition-all hover:scale-[1.05] active:scale-[0.95] mb-8 border-b-4 border-orange-600 active:border-b-0 active:translate-y-1"
      >
        JOGAR AGORA!
      </button>

      <div className="w-full bg-blue-50 rounded-2xl p-5 border-2 border-blue-100 mb-6">
        <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest mb-3 border-b-2 border-blue-100 pb-2 text-center">
          Placar de Líderes
        </h3>
        {scores.length === 0 ? (
          <p className="text-center text-blue-300 font-bold py-2">Sem jogadas ainda!</p>
        ) : (
          <div className="max-h-32 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {scores.map((s, i) => (
              <div key={i} className="flex justify-between items-center text-sm bg-white p-2 rounded-lg shadow-sm">
                <span className="text-slate-400 w-20 truncate font-semibold">{s.date}</span>
                <span className="text-xs px-2 py-1 rounded-full bg-indigo-100 text-indigo-600 font-bold">
                  {s.size}
                </span>
                <span className="font-mono text-orange-500 font-black text-base ml-auto">
                  {s.points}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button 
        onClick={handleDownload}
        disabled={isDownloading}
        className="text-xs font-bold text-slate-400 hover:text-pink-500 flex items-center gap-1 transition-colors uppercase tracking-widest disabled:opacity-50"
      >
        {isDownloading ? 'Baixando...' : '📥 Baixar Código Fonte'}
      </button>
    </div>
  );
};

export default Menu;