
import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import WelcomeScreen from './components/WelcomeScreen';
import InterviewScreen from './components/InterviewScreen';
import { InterviewData, InterviewFeedback, TranscriptionEntry } from './types';
import { LogoIcon } from './components/IconComponents';

type AppState = 'welcome' | 'starting' | 'interviewing' | 'analyzing' | 'finished';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('welcome');
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);

  const generateFeedback = async (transcript: TranscriptionEntry[], currentInterviewData: InterviewData | null): Promise<InterviewFeedback | null> => {
    if (!currentInterviewData) return null;

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

    const formattedTranscript = transcript.map(entry => `${entry.speaker === 'user' ? 'المرشح' : 'مدير الموارد البشرية'}: ${entry.text}`).join('\n');

    const prompt = `
        بصفتك مدير موارد بشرية خبير، قم بتحليل نص المقابلة التالي للمرشح الذي يتقدم للوظيفة بالوصف التالي:
        الوصف الوظيفي: "${currentInterviewData.jobDescription}"
        
        وهذه هي السيرة الذاتية للمرشح:
        السيرة الذاتية: "${currentInterviewData.cvContent}"
        
        نص المقابلة:
        ${formattedTranscript}
        
        قم بتقديم تقييم بناء ومفصل باللغة العربية (اللهجة المصرية). يجب أن يتضمن التقييم ما يلي:
        1.  نقاط القوة الرئيسية التي أظهرها المرشح (3-4 نقاط).
        2.  مجالات التحسين التي يمكن للمرشح العمل عليها (2-3 نقاط).
        3.  توصية عامة بخصوص مدى ملاءمة المرشح للوظيفة.
        
        تأكد من أن يكون التحليل موضوعيًا ومبنيًا على الأدلة من المقابلة والسيرة الذاتية.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        strengths: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: 'قائمة بنقاط القوة لدى المرشح.'
                        },
                        areasForImprovement: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: 'قائمة بمجالات التحسين للمرشح.'
                        },
                        overallRecommendation: {
                            type: Type.STRING,
                            description: 'توصية عامة وموجزة.'
                        }
                    },
                    required: ['strengths', 'areasForImprovement', 'overallRecommendation']
                }
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as InterviewFeedback;
    } catch (error) {
        console.error("Error generating feedback:", error);
        return null;
    }
  };

  const handleStartInterview = useCallback((data: InterviewData) => {
    setInterviewData(data);
    setAppState('starting');
  }, []);
  
  const handleFinishInterview = useCallback(async (finalTranscript: TranscriptionEntry[]) => {
    setAppState('analyzing');
    const feedbackResult = await generateFeedback(finalTranscript, interviewData);
    setFeedback(feedbackResult);
    setAppState('finished');
  }, [interviewData]);

  const resetApp = () => {
    setAppState('welcome');
    setInterviewData(null);
    setFeedback(null);
  };

  const renderContent = () => {
    switch (appState) {
      case 'welcome':
        return <WelcomeScreen onStart={handleStartInterview} />;
      case 'starting':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-lg">
            <div className="mb-4">
                <LogoIcon className="w-16 h-16 text-cyan-400"/>
            </div>
            <h2 className="text-3xl font-bold text-cyan-300 mb-2">غرفة المقابلة جاهزة</h2>
            <p className="text-slate-400 mt-2 mb-8 max-w-sm">مدير الموارد البشرية الذكي في انتظارك. اضغط على الزر أدناه لبدء المقابلة الصوتية.</p>
            <button
              onClick={() => setAppState('interviewing')}
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-300 text-lg flex items-center space-x-2 rtl:space-x-reverse"
            >
                <span>الانضمام الآن</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h5a3 3 0 013 3v1" />
                </svg>
            </button>
        </div>
        );
       case 'interviewing':
        if (!interviewData) return null;
        return <InterviewScreen interviewData={interviewData} onFinish={handleFinishInterview} />;
       case 'analyzing':
        return (
            <div className="flex flex-col items-center justify-center h-full text-center bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-lg">
                <div className="animate-pulse mb-4">
                    <LogoIcon className="w-16 h-16 text-cyan-400"/>
                </div>
                <h2 className="text-3xl font-bold text-cyan-300 mb-2">جاري تحليل أدائك...</h2>
                <p className="text-slate-400 mt-2 mb-8 max-w-sm">يقوم مدير الموارد البشرية الذكي بمراجعة إجاباتك لإعطائك تقييمًا مفصلاً.</p>
                <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            </div>
        );
      case 'finished':
         if (!feedback) {
            return (
              <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-lg">
                <h2 className="text-3xl font-bold text-red-400 mb-4">حدث خطأ</h2>
                <p className="text-slate-300 text-lg max-w-md">عذراً، لم نتمكن من إنشاء تقييم لأدائك. يمكنك إجراء مقابلة جديدة.</p>
                 <button onClick={resetApp} className="mt-8 bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-6 rounded-lg">
                  إجراء مقابلة جديدة
                </button>
              </div>
            );
        }
        return (
            <div className="w-full max-w-3xl mx-auto bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 h-full overflow-y-auto">
                <h1 className="text-3xl font-bold text-center mb-2 text-cyan-300">تقرير أداء المقابلة</h1>
                <p className="text-center text-slate-400 mb-8">إليك تحليل لأدائك بناءً على إجاباتك.</p>
                
                <div className="space-y-6 text-right">
                    <div>
                        <h2 className="text-xl font-semibold text-green-400 mb-3 border-b-2 border-green-400/30 pb-2 flex items-center justify-end gap-2">
                            <span>نقاط القوة</span>
                            <span>✅</span>
                        </h2>
                        <ul className="list-disc list-inside space-y-2 text-slate-200 pr-4">
                            {feedback.strengths.map((item, index) => <li key={`strength-${index}`}>{item}</li>)}
                        </ul>
                    </div>
    
                    <div>
                         <h2 className="text-xl font-semibold text-yellow-400 mb-3 border-b-2 border-yellow-400/30 pb-2 flex items-center justify-end gap-2">
                            <span>مجالات التحسين</span>
                            <span>💡</span>
                         </h2>
                        <ul className="list-disc list-inside space-y-2 text-slate-200 pr-4">
                            {feedback.areasForImprovement.map((item, index) => <li key={`improvement-${index}`}>{item}</li>)}
                        </ul>
                    </div>
    
                    <div>
                        <h2 className="text-xl font-semibold text-blue-400 mb-3 border-b-2 border-blue-400/30 pb-2 flex items-center justify-end gap-2">
                            <span>التوصية العامة</span>
                            <span>📜</span>
                        </h2>
                        <p className="text-slate-200 leading-relaxed">{feedback.overallRecommendation}</p>
                    </div>
                </div>
    
                <div className="text-center mt-8">
                    <button
                      onClick={resetApp}
                      className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-300"
                    >
                      إجراء مقابلة جديدة
                    </button>
                </div>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
       <header className="absolute top-0 left-0 right-0 p-4 flex justify-center">
         <div className="flex items-center space-x-3 rtl:space-x-reverse text-2xl font-bold text-slate-200">
            <LogoIcon className="w-10 h-10 text-cyan-400"/>
            <span>مدير الموارد البشرية الذكي</span>
         </div>
       </header>
      <main className="w-full max-w-4xl h-[70vh] flex items-center justify-center">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
