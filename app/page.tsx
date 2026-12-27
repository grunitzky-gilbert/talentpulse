'use client';

import { useState, useRef, useEffect } from 'react';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  length: number;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export default function InterviewCopilot() {
  const [resume, setResume] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [transcript, setTranscript] = useState('');
  const [answer, setAnswer] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const speechWindow = window as WindowWithSpeechRecognition;
    const SpeechRecognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let currentTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      if (transcript) generateAnswer(transcript);
    } else {
      setTranscript('');
      setAnswer('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const generateAnswer = async (questionText: string) => {
     if (!questionText.trim() || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, jobDesc, question: questionText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate answer');
      setAnswer(data.answer);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col gap-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold tracking-tight text-emerald-400">TALENTPLUSE</h1>

      {/* Context Inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-slate-400">Your Resume / Background</label>
          <textarea
            className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm h-32 focus:outline-none focus:border-emerald-500"
            placeholder="Paste your resume summary here..."
            value={resume}
            onChange={(e) => setResume(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-slate-400">Job Description</label>
          <textarea
            className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm h-32 focus:outline-none focus:border-emerald-500"
            placeholder="Paste job description here..."
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
          />
        </div>
      </div>

      {/* Live Capture & Question Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <span className="font-medium text-slate-300">Live Interview Question Feed</span>
          <button
            onClick={toggleListening}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              isListening ? 'bg-red-600 hover:bg-red-500 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {isListening ? 'Stop Listening' : 'Start Listening'}
          </button>
        </div>
        <input
          type="text"
          className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm w-full focus:outline-none focus:border-emerald-500"
          placeholder="Or type/paste question here manually..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && generateAnswer(transcript)}
        />
      </div>

      {/* Glance-Mode Output Box */}
      <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-5 flex flex-col gap-3 flex-1 min-h-[200px]">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <span className="text-sm font-semibold text-emerald-400">Instant Talking Points (Glance Mode)</span>
          {loading && <span className="text-xs text-slate-400 animate-pulse">Generating strategy...</span>}
        </div>
        <div className="text-slate-200 text-sm whitespace-pre-line leading-relaxed">
          {answer || 'Waiting for question input...'}
        </div>
      </div>
    </main>
  );
}