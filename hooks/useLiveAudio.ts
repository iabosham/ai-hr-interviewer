
import { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from "@google/genai";
import { encode, decode, decodeAudioData } from '../utils/audioUtils';
import { InterviewData, TranscriptionEntry } from '../types';

type Status = 'idle' | 'connecting' | 'connected' | 'closed' | 'error';
interface Blob {
  data: string;
  mimeType: string;
}

const useLiveAudio = (interviewData: InterviewData) => {
  const [status, setStatus] = useState<Status>('idle');
  const [transcriptions, setTranscriptions] = useState<TranscriptionEntry[]>([]);
  const sessionRef = useRef<LiveSession | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');

  const disconnect = useCallback(() => {
    if (sessionRef.current) {
        sessionRef.current.close();
        sessionRef.current = null;
    }
    if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
    }
    if (mediaStreamSourceRef.current) {
        mediaStreamSourceRef.current.disconnect();
        mediaStreamSourceRef.current = null;
    }
    if(audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
    }
     if(outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
        outputAudioContextRef.current.close();
    }
    setStatus('closed');
  }, []);

  useEffect(() => {
    const connect = async () => {
      setStatus('connecting');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

        const systemInstruction = `أنت مدير موارد بشرية محترف تجري مقابلة عمل. لهجتك هي العامية المصرية البيضاء (المحايدة). تفاعل مع المرشح بناءً على الوصف الوظيفي التالي: "${interviewData.jobDescription}" والسيرة الذاتية للمرشح: "${interviewData.cvContent}". ابدأ بالترحيب بالمرشح وادعوه لتقديم نفسه. ثم اطرح أسئلة سلوكية وتقنية ذات صلة بالوظيفة. حافظ على حوار طبيعي وتفاعلي.`;
        
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
            systemInstruction,
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
          callbacks: {
            onopen: () => {
              setStatus('connected');
              const source = audioContextRef.current!.createMediaStreamSource(stream);
              mediaStreamSourceRef.current = source;
              const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
              scriptProcessorRef.current = scriptProcessor;

              scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                const pcmBlob = createBlob(inputData);
                sessionPromise.then((session) => {
                    session.sendRealtimeInput({ media: pcmBlob });
                });
              };

              source.connect(scriptProcessor);
              scriptProcessor.connect(audioContextRef.current!.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
              handleTranscription(message);
              
              const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
              if (base64Audio && outputAudioContextRef.current) {
                  nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
                  const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
                  const source = outputAudioContextRef.current.createBufferSource();
                  source.buffer = audioBuffer;
                  source.connect(outputAudioContextRef.current.destination);
                  source.addEventListener('ended', () => { audioSourcesRef.current.delete(source); });
                  source.start(nextStartTimeRef.current);
                  nextStartTimeRef.current += audioBuffer.duration;
                  audioSourcesRef.current.add(source);
              }

               if (message.serverContent?.interrupted) {
                  for (const source of audioSourcesRef.current.values()) {
                      source.stop();
                      audioSourcesRef.current.delete(source);
                  }
                  nextStartTimeRef.current = 0;
              }
            },
            onerror: (e: ErrorEvent) => {
              console.error('Session error:', e);
              setStatus('error');
              disconnect();
            },
            onclose: () => {
              setStatus('closed');
            },
          },
        });
        sessionRef.current = await sessionPromise;
      } catch (error) {
        console.error('Failed to start audio session:', error);
        setStatus('error');
      }
    };
    
     const handleTranscription = (message: LiveServerMessage) => {
        if (message.serverContent?.outputTranscription) {
            currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
        }
        if (message.serverContent?.inputTranscription) {
            currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
        }

        if (message.serverContent?.turnComplete) {
            const userInput = currentInputTranscriptionRef.current.trim();
            const modelOutput = currentOutputTranscriptionRef.current.trim();
            
            setTranscriptions(prev => {
                const newEntries: TranscriptionEntry[] = [];
                if(userInput) {
                    newEntries.push({ id: Date.now() + 1, speaker: 'user', text: userInput });
                }
                if(modelOutput) {
                    newEntries.push({ id: Date.now() + 2, speaker: 'model', text: modelOutput });
                }
                return [...prev, ...newEntries];
            });

            currentInputTranscriptionRef.current = '';
            currentOutputTranscriptionRef.current = '';
        }
    };

    const createBlob = (data: Float32Array): Blob => {
        const l = data.length;
        const int16 = new Int16Array(l);
        for (let i = 0; i < l; i++) {
            int16[i] = data[i] * 32768;
        }
        return {
            data: encode(new Uint8Array(int16.buffer)),
            mimeType: 'audio/pcm;rate=16000',
        };
    };

    connect();

    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interviewData.jobDescription, interviewData.cvContent]);

  return { status, transcriptions, disconnect };
};

export default useLiveAudio;
