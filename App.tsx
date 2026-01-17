
import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { ShoppingSection } from './components/ShoppingSection';
import { GeminiService } from './services/geminiService';
import { DesignSession, ShoppingResult } from './types';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [currentDesign, setCurrentDesign] = useState<DesignSession | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [shoppingResults, setShoppingResults] = useState<ShoppingResult[]>([]);
  const [shoppingText, setShoppingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<DesignSession[]>([]);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);
    setShoppingResults([]);
    setShoppingText('');

    try {
      const imageUrl = await GeminiService.generateDesign(prompt);
      const newDesign: DesignSession = {
        id: Math.random().toString(36).substr(2, 9),
        prompt: prompt,
        imageUrl: imageUrl,
        timestamp: Date.now()
      };
      
      setCurrentDesign(newDesign);
      setHistory(prev => [newDesign, ...prev]);
      
      handleSearch(prompt);
    } catch (err: any) {
      setError(err.message || "Failed to generate design. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSearch = async (searchTerm: string) => {
    setIsSearching(true);
    try {
      const results = await GeminiService.findSimilarItems(searchTerm);
      setShoppingResults(results.links);
      setShoppingText(results.text);
    } catch (err) {
      console.error("Search failed", err);
    } finally {
      setIsSearching(false);
    }
  };

  const clearCurrent = () => {
    setCurrentDesign(null);
    setPrompt('');
    setShoppingResults([]);
    setShoppingText('');
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8 w-full flex flex-col gap-12">
        
        {/* Input Section */}
        <section className="text-center space-y-6 max-w-2xl mx-auto w-full">
          <h2 className="text-4xl md:text-5xl font-bold serif leading-tight text-stone-900">
            Design your <span className="italic text-stone-400">dream</span> wardrobe.
          </h2>
          <p className="text-stone-500 text-lg">
            Describe a garment, pattern, or style. Our AI creates the design and finds where to buy it for less.
          </p>
          
          <form onSubmit={handleGenerate} className="relative group">
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. A bohemian silk maxi dress with floral embroidery..."
              className="w-full pl-6 pr-32 py-5 bg-white border-2 border-stone-200 rounded-2xl shadow-sm focus:border-stone-900 focus:outline-none transition-all text-lg text-stone-800 placeholder-stone-400"
            />
            <button 
              type="submit"
              disabled={isGenerating || !prompt.trim()}
              className="absolute right-3 top-3 bottom-3 bg-stone-900 text-white px-6 rounded-xl font-bold hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-400 transition-all flex items-center gap-2"
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Designing...</span>
                </>
              ) : (
                'Create'
              )}
            </button>
          </form>
          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
        </section>

        {/* Studio View */}
        {(currentDesign || isGenerating) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-fade-in items-start">
            {/* Design Preview */}
            <div className="space-y-6">
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-stone-100 shadow-xl border border-stone-200/50">
                {isGenerating ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50 space-y-4">
                    <div className="w-16 h-16 border-4 border-stone-900 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-stone-400 font-medium italic animate-pulse">Sketching your design...</p>
                  </div>
                ) : (
                  currentDesign && (
                    <img 
                      src={currentDesign.imageUrl} 
                      alt={currentDesign.prompt}
                      className="w-full h-full object-cover"
                    />
                  )
                )}
              </div>
              <div className="flex justify-between items-center">
                <button 
                  onClick={clearCurrent}
                  className="text-stone-400 hover:text-stone-900 transition-colors text-sm font-medium uppercase tracking-widest flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  New Draft
                </button>
                <div className="flex gap-2">
                  <button className="p-3 bg-white border border-stone-200 rounded-full hover:bg-stone-50 transition-all shadow-sm">
                    <svg className="w-5 h-5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Shopping & Details Side */}
            <div className="space-y-8 lg:sticky lg:top-24">
              <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
                <h3 className="text-xl font-bold serif mb-4 text-stone-900 underline decoration-stone-200 underline-offset-8">Design Notes</h3>
                <p className="text-stone-600 leading-relaxed italic">
                  "{currentDesign?.prompt || prompt}"
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {['Couture AI', 'Exclusive Pattern', 'Collection 01'].map(tag => (
                    <span key={tag} className="px-3 py-1 bg-stone-50 border border-stone-200 rounded-full text-[10px] uppercase font-bold text-stone-500">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <ShoppingSection 
                loading={isSearching} 
                results={shoppingResults} 
                explanation={shoppingText} 
              />
            </div>
          </div>
        )}

        {/* History / Gallery */}
        {history.length > 1 && !currentDesign && (
          <section className="space-y-8 pt-12 border-t border-stone-200">
            <h3 className="text-2xl font-bold serif text-stone-900">Your Atelier History</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {history.map((design) => (
                <button 
                  key={design.id}
                  onClick={() => {
                    setCurrentDesign(design);
                    handleSearch(design.prompt);
                  }}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-white border border-stone-200 transition-all hover:shadow-lg hover:-translate-y-1"
                >
                  <img 
                    src={design.imageUrl} 
                    alt={design.prompt} 
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-stone-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white/90 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-stone-900 shadow-sm">Recall</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {!currentDesign && !isGenerating && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
            {[
              { title: 'Describe', text: 'Use text prompts to define fabrics, cuts, and colors.', icon: '✍️' },
              { title: 'Refine', text: 'Our models generate unique high-fidelity fashion sketches.', icon: '✨' },
              { title: 'Purchase', text: 'Find immediate, budget-friendly matches across major retailers.', icon: '🛍️' }
            ].map((item, i) => (
              <div key={i} className="p-8 bg-white border border-stone-200 rounded-3xl shadow-sm space-y-4 hover:border-stone-400 transition-colors">
                <div className="text-3xl">{item.icon}</div>
                <h4 className="text-xl font-bold serif text-stone-900">{item.title}</h4>
                <p className="text-stone-500 text-sm leading-relaxed">{item.text}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </Layout>
  );
};

export default App;
