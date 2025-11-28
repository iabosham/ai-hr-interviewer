
import React, { useEffect, useRef } from 'react';
import { InterviewData, TranscriptionEntry } from '../types';
import useLiveAudio from '../hooks/useLiveAudio';
import { MicIcon, EndCallIcon, WifiIcon, LogoIcon } from './IconComponents';

interface InterviewScreenProps {
  interviewData: InterviewData;
  onFinish: (finalTranscript: TranscriptionEntry[]) => void;
}

const InterviewScreen: React.FC<InterviewScreenProps> = ({ interviewData, onFinish }) => {
  const { status, transcriptions, disconnect } = useLiveAudio(interviewData);
  const transcriptionsEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    transcriptionsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcriptions]);

  const handleEndCall = () => {
    disconnect();
    onFinish(transcriptions);
  };

  const statusMap = {
    idle: { text: "جاري البدء...", color: "text-slate-400" },
    connecting: { text: "جاري الاتصال...", color: "text-yellow-400" },
    connected: { text: "متصل", color: "text-green-400" },
    closed: { text: "انتهت المكالمة", color: "text-red-400" },
    error: { text: "خطأ في الاتصال", color: "text-red-500" },
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row-reverse bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
        {/* Main call interface */}
        <div className="flex-1 flex flex-col p-4 md:p-6">
            {/* "Video" panels */}
            <div className="flex-grow grid grid-rows-2 md:grid-rows-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/70 rounded-lg flex flex-col items-center justify-center p-4 relative border border-slate-700">
                    <LogoIcon className="w-24 h-24 text-cyan-400" />
                    <h3 className="mt-4 text-lg font-semibold text-slate-200">مدير الموارد البشرية</h3>
                </div>
                <div className="bg-slate-900/70 rounded-lg flex flex-col items-center justify-center p-4 relative border border-slate-700">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${status === 'connected' ? 'bg-cyan-500/20' : 'bg-slate-700/20'}`}>
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${status === 'connected' ? 'bg-cyan-500 animate-pulse' : 'bg-slate-600'}`}>
                            <MicIcon className="w-10 h-10 text-white"/>
                        </div>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-200">أنت (المرشح)</h3>
                </div>
            </div>
            
            {/* Controls */}
            <div className="mt-4 flex flex-col items-center justify-center">
                 <div className="flex items-center space-x-2 rtl:space-x-reverse text-sm mb-4">
                   <WifiIcon className={`w-4 h-4 ${statusMap[status].color}`} />
                   <span className={statusMap[status].color}>{statusMap[status].text}</span>
                </div>
                <button
                  onClick={handleEndCall}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold p-3 rounded-full transition-colors duration-300"
                  aria-label="إنهاء المقابلة"
                >
                 <EndCallIcon className="w-6 h-6" />
                </button>
            </div>
        </div>

        {/* Transcription panel */}
        <div className="w-full md:w-80 lg:w-96 bg-slate-900/70 flex flex-col border-t md:border-t-0 md:border-l border-slate-700">
            <h2 className="text-lg font-bold p-4 border-b border-slate-700 text-slate-200">نص المقابلة</h2>
            <div className="flex-grow p-4 overflow-y-auto">
                <div className="space-y-4">
                    {transcriptions.length === 0 && (
                      <div className="text-center text-slate-400 mt-8">
                        <p>ستظهر المقابلة هنا عند بدئها.</p>
                      </div>
                    )}
                    {transcriptions.map((entry) => (
                        <div key={entry.id} className={`flex ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs px-3 py-2 rounded-lg ${entry.speaker === 'user' ? 'bg-cyan-800 text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
                                <p className="text-xs font-bold mb-1 opacity-75">{entry.speaker === 'user' ? 'أنت' : 'مدير الموارد البشرية'}</p>
                                <p className="text-sm">{entry.text}</p>
                            </div>
                        </div>
                    ))}
                     <div ref={transcriptionsEndRef} />
                </div>
            </div>
        </div>
    </div>
  );
};

export default InterviewScreen;
