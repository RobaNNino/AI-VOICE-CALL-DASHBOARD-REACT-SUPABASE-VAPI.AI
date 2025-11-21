import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { Phone, Users, Play, BarChart3, Clock, BrainCircuit, PhoneIncoming, RefreshCw, Loader2 } from 'lucide-react';

// CONFIGURAZIONE DIRETTA
const supabaseUrl = 'https://epqvsbqphyxkcrbrfczh.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwcXZzYnFwaHl4a2NyYnJmY3poIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MDg2MzgsImV4cCI6MjA3OTI4NDYzOH0.Dx8xa9CMEk9qCwT6pbkdmKvzAP_ovBiHYk4oCzoYBlQ';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function App() {
  const [selectedCall, setSelectedCall] = useState(null);
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCalls();
    // Realtime Listener
    const channel = supabase.channel('calls-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'calls' }, (payload) => {
        setCalls(prev => [payload.new, ...prev]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchCalls = async () => {
    setLoading(true);
    const { data } = await supabase.from('calls').select('*').order('created_at', { ascending: false });
    if (data) setCalls(data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans flex">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 border-r border-slate-800 p-4 flex flex-col gap-4">
        <div className="text-xl font-bold text-white flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">M</div>
          Mktg<span className="text-blue-500">AI</span>
        </div>
        <div className="bg-blue-600 text-white p-3 rounded flex gap-3 items-center"><BarChart3 size={20}/> Dashboard</div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex justify-between items-center px-6">
          <span className="text-green-400 flex items-center gap-2 text-sm font-mono"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> SYSTEM ONLINE</span>
          <button onClick={fetchCalls}><RefreshCw size={18}/></button>
        </header>

        <div className="p-6 grid grid-cols-3 gap-6 h-full overflow-hidden pb-20">
          {/* Lista */}
          <div className="col-span-1 bg-slate-900 rounded border border-slate-800 overflow-y-auto">
            {loading && <div className="p-4 text-center"><Loader2 className="animate-spin mx-auto"/></div>}
            {calls.map(call => (
              <div key={call.id} onClick={() => setSelectedCall(call)} 
                className={`p-4 border-b border-slate-800 cursor-pointer hover:bg-slate-800 ${selectedCall?.id === call.id ? 'bg-slate-800 border-l-4 border-blue-500' : ''}`}>
                <div className="font-bold text-white">{call.caller_number}</div>
                <div className="text-xs text-slate-500 flex justify-between mt-1">
                  <span>{format(parseISO(call.created_at), 'HH:mm', { locale: it })}</span>
                  <span>{call.duration}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Dettaglio */}
          <div className="col-span-2 bg-slate-900 rounded border border-slate-800 overflow-y-auto p-6">
            {selectedCall ? (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <h2 className="text-2xl font-bold text-white">{selectedCall.caller_number}</h2>
                  {selectedCall.recording_url && (
                    <a href={selectedCall.recording_url} target="_blank" className="bg-blue-600 px-4 py-2 rounded text-white text-sm flex gap-2"><Play size={16}/> Audio</a>
                  )}
                </div>
                
                {selectedCall.summary && (
                  <div className="bg-slate-800 p-4 rounded border border-slate-700">
                    <div className="text-purple-400 text-xs font-bold uppercase mb-2 flex gap-2"><BrainCircuit size={14}/> Analisi AI</div>
                    <p className="text-slate-300">{selectedCall.summary}</p>
                  </div>
                )}

                <div className="space-y-4">
                  {Array.isArray(selectedCall.transcript) ? selectedCall.transcript.map((msg, i) => {
                    if (!msg) return null;
                    const isBot = ['assistant', 'bot', 'ai'].includes(msg.role);
                    return (
                      <div key={i} className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-[80%] p-3 rounded text-sm ${isBot ? 'bg-slate-800 text-slate-300' : 'bg-blue-600 text-white'}`}>
                          <div className="text-[10px] font-bold opacity-50 uppercase mb-1">{msg.role || 'Unknown'}</div>
                          {msg.message || msg.text || ''}
                        </div>
                      </div>
                    )
                  }) : (
                    <div className="text-slate-500 text-sm italic">
                      Trascrizione non disponibile. 
                      {selectedCall.transcript && typeof selectedCall.transcript === 'string' && (
                        <div className="mt-2 text-xs font-mono bg-slate-950 p-2 rounded overflow-x-auto">
                          {selectedCall.transcript}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 flex-col">
                <PhoneIncoming size={48} className="mb-4 opacity-20"/>
                Seleziona una chiamata
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}