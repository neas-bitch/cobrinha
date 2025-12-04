import React from 'react';

interface GameOverModalProps {
  isWin: boolean;
  score: number;
  onRestart: () => void;
  onMenu: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ isWin, score, onRestart, onMenu }) => {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm p-4 animate-in fade-in duration-300 rounded-3xl">
      <div className="bg-white border-4 border-yellow-300 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl transform scale-100 relative overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-pink-200 rounded-full opacity-50"></div>
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-cyan-200 rounded-full opacity-50"></div>

        <h2 className={`text-4xl font-black mb-2 mt-4 relative z-10 drop-shadow-sm ${isWin ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500' : 'text-slate-700'}`}>
          {isWin ? 'PARABÉNS!' : 'AH NÃO!'}
        </h2>
        <p className="text-slate-500 mb-8 font-bold text-lg relative z-10">
          Você pegou <span className="text-pink-500 text-2xl">{score}</span> morangos!
        </p>
        
        <div className="flex flex-col gap-3 relative z-10">
          <button
            onClick={onRestart}
            className="w-full py-4 bg-green-400 hover:bg-green-300 text-white font-black text-xl rounded-xl border-b-4 border-green-600 active:border-b-0 active:translate-y-1 transition-all"
          >
            Jogar De Novo
          </button>
          <button
            onClick={onMenu}
            className="w-full py-4 bg-blue-400 hover:bg-blue-300 text-white font-black text-xl rounded-xl border-b-4 border-blue-600 active:border-b-0 active:translate-y-1 transition-all"
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;