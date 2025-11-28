
import React, { useState, useCallback } from 'react';
import { InterviewData } from '../types';
import { UploadIcon } from './IconComponents';
import * as pdfjsLib from 'pdfjs-dist';

// Set the worker source for pdf.js to process PDFs in a background thread.
// This is necessary for the library to function correctly when loaded from a CDN.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;

interface WelcomeScreenProps {
  onStart: (data: InterviewData) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [cvContent, setCvContent] = useState('');
  const [cvFileName, setCvFileName] = useState('');
  const [error, setError] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('من فضلك قم برفع ملف بصيغة .pdf فقط.');
      setCvContent('');
      setCvFileName('');
      return;
    }
    
    setIsParsing(true);
    setCvFileName(file.name);
    setError('');
    setCvContent('');

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        if (!arrayBuffer) {
          throw new Error('لا يمكن قراءة الملف.');
        }

        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const textPromises = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          textPromises.push(page.getTextContent());
        }

        const textContents = await Promise.all(textPromises);
        const fullText = textContents.map(content => 
            content.items.map(item => (item as any).str).join(' ')
        ).join('\n');
        
        setCvContent(fullText.trim());
      } catch (err) {
        console.error("Error parsing PDF:", err);
        setError('حدث خطأ أثناء تحليل ملف الـ PDF. تأكد من أن الملف سليم.');
        setCvFileName('');
      } finally {
        setIsParsing(false);
      }
    };
    reader.onerror = () => {
      setError('حدث خطأ أثناء قراءة الملف.');
      setIsParsing(false);
      setCvFileName('');
    };

    reader.readAsArrayBuffer(file);
  }, []);
  
  const isFormValid = jobDescription.trim() !== '' && cvContent.trim() !== '' && !isParsing;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isFormValid) {
      onStart({ jobDescription, cvContent });
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700">
      <h1 className="text-3xl font-bold text-center mb-2 text-cyan-300">ابدأ مقابلتك الوظيفية</h1>
      <p className="text-center text-slate-400 mb-8">قم بملء البيانات التالية لبدء المقابلة مع مدير الموارد البشرية الذكي.</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="jobDescription" className="block text-sm font-medium text-slate-300 mb-2">الوصف الوظيفي</label>
          <textarea
            id="jobDescription"
            rows={5}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
            placeholder="ادخل الوصف الوظيفي الذي تتقدم له هنا..."
          />
        </div>
        <div>
           <label htmlFor="cvFile" className="block text-sm font-medium text-slate-300 mb-2">السيرة الذاتية (CV)</label>
           <label
            htmlFor="cv-upload"
            className="flex justify-center items-center w-full h-32 px-4 transition bg-slate-900 border-2 border-slate-700 border-dashed rounded-md appearance-none cursor-pointer hover:border-cyan-400 focus:outline-none"
           >
                <span className="flex items-center space-x-2 rtl:space-x-reverse">
                    <UploadIcon className="w-6 h-6 text-slate-500" />
                    <span className="font-medium text-slate-500 text-center">
                       {isParsing ? 'جاري تحليل السيرة الذاتية...' : (cvFileName ? cvFileName : 'اسحب وأفلت ملفك هنا أو اضغط للاختيار (.pdf فقط)')}
                    </span>
                </span>
                <input id="cv-upload" type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" disabled={isParsing} />
           </label>
           {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>
        <button
          type="submit"
          disabled={!isFormValid}
          className="w-full bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out disabled:bg-slate-700 disabled:cursor-not-allowed hover:bg-cyan-700 focus:outline-none focus:ring-4 focus:ring-cyan-500 focus:ring-opacity-50 flex items-center justify-center"
        >
          {isParsing ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              جاري التحميل...
            </>
          ) : 'ابدأ المقابلة'}
        </button>
      </form>
    </div>
  );
};

export default WelcomeScreen;
