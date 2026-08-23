import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Brain,
  FileText,
  Search,
  Bot,
  BookOpen,
  ShieldCheck,
  Zap,
  ArrowRight,
  Menu,
  X,
  CheckCircle2,
  GraduationCap,
  Building2,
  Users,
  FlaskConical,
  FileCheck2,
  MessageSquareText,
  Layers,
  Sparkles
} from 'lucide-react';

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleExampleClick = (questionText) => {
    navigate(`/chat?q=${encodeURIComponent(questionText)}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white overflow-x-hidden">
      
      {/* Background Gradient Highlights */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-[2px] shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Brain className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tight text-white">
                DocuMind <span className="text-indigo-400">AI</span>
              </span>
              <span className="text-[10px] text-slate-400 tracking-wider uppercase -mt-1 font-semibold">
                Intelligent Knowledge Assistant
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#home" className="hover:text-indigo-400 transition-colors">Home</a>
            <a href="#how-it-works" className="hover:text-indigo-400 transition-colors">How It Works</a>
            <a href="#features" className="hover:text-indigo-400 transition-colors">Features</a>
            <a href="#use-cases" className="hover:text-indigo-400 transition-colors">Use Cases</a>
            <a href="#examples" className="hover:text-indigo-400 transition-colors">Examples</a>
            <a href="#architecture" className="hover:text-indigo-400 transition-colors">Architecture</a>
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-all duration-200"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 pt-2 pb-6 space-y-4">
            <a href="#home" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-300 hover:text-indigo-400 font-medium">Home</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-300 hover:text-indigo-400 font-medium">How It Works</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-300 hover:text-indigo-400 font-medium">Features</a>
            <a href="#use-cases" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-300 hover:text-indigo-400 font-medium">Use Cases</a>
            <a href="#examples" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-300 hover:text-indigo-400 font-medium">Examples</a>
            <a href="#architecture" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-300 hover:text-indigo-400 font-medium">Architecture</a>
            <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
              <Link to="/login" className="w-full text-center py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 font-medium">Sign In</Link>
              <Link to="/register" className="w-full text-center py-2 rounded-xl bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-500/25">Get Started</Link>
            </div>
          </div>
        )}
      </header>

      {/* 1. HERO SECTION */}
      <section id="home" className="relative pt-16 pb-20 md:pt-24 md:pb-32 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 text-xs sm:text-sm font-medium mb-8 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>DocuMind AI — Intelligent Knowledge Assistant</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.15]">
            Turn your documents into an{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              intelligent knowledge base
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
            Upload your PDFs and ask natural-language questions. DocuMind AI retrieves relevant information and generates answers grounded in your documents.
          </p>

          <p className="mt-3 text-sm text-slate-400 max-w-2xl mx-auto">
            Ask questions about your documents and get grounded answers backed by your knowledge base.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-500/30 hover:scale-[1.02] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/documents"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold text-base transition-all duration-200 flex items-center justify-center gap-2"
            >
              <FileText className="w-5 h-5 text-indigo-400" />
              Upload Documents
            </Link>
          </div>

        </div>
      </section>

      {/* 2. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Simple Workflow
            </h2>
            <p className="mt-3 text-3xl sm:text-4xl font-bold text-white">
              How It Works
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Step 01 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col items-start relative">
              <span className="text-3xl font-black text-indigo-500/80 font-mono mb-4">01</span>
              <h3 className="text-lg font-bold text-white mb-2">Upload</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Upload your PDF documents.
              </p>
            </div>

            {/* Step 02 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col items-start relative">
              <span className="text-3xl font-black text-purple-500/80 font-mono mb-4">02</span>
              <h3 className="text-lg font-bold text-white mb-2">Understand</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                DocuMind AI extracts and indexes the document content.
              </p>
            </div>

            {/* Step 03 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col items-start relative">
              <span className="text-3xl font-black text-cyan-500/80 font-mono mb-4">03</span>
              <h3 className="text-lg font-bold text-white mb-2">Ask</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Ask questions using natural language.
              </p>
            </div>

            {/* Step 04 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col items-start relative">
              <span className="text-3xl font-black text-emerald-500/80 font-mono mb-4">04</span>
              <h3 className="text-lg font-bold text-white mb-2">Answer</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Get grounded answers with relevant sources.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 3. KEY FEATURES SECTION */}
      <section id="features" className="py-20 sm:py-28 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Core Capabilities
            </h2>
            <p className="mt-3 text-3xl sm:text-4xl font-bold text-white">
              Key Features
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-12 h-12 rounded-xl bg-indigo-950 border border-indigo-800/50 flex items-center justify-center text-indigo-400 mb-6">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">📄 Document Intelligence</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Upload and understand your knowledge documents.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-800/50 flex items-center justify-center text-purple-400 mb-6">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">🔎 Semantic Search</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Find relevant information based on meaning, not just keywords.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-12 h-12 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 mb-6">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">🤖 AI-Powered Answers</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Generate natural-language answers using retrieved document context.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-6">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">📚 Source References</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                See where the answer came from.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-12 h-12 rounded-xl bg-amber-950 border border-amber-800/50 flex items-center justify-center text-amber-400 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">🛡️ No-Guessing Mode</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                If information is unavailable, the assistant clearly says it does not know.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="w-12 h-12 rounded-xl bg-rose-950 border border-rose-800/50 flex items-center justify-center text-rose-400 mb-6">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">⚡ Fast Retrieval</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Retrieve relevant information efficiently from the indexed knowledge base.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 4. USE CASES SECTION */}
      <section id="use-cases" className="py-20 bg-slate-900/30 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Industry Applications
            </h2>
            <p className="mt-3 text-3xl sm:text-4xl font-bold text-white">
              Built for knowledge-heavy workflows
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Card 1 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-indigo-950 text-indigo-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white text-lg">🎓 Education</h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                College handbooks, academic policies, FAQs.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-purple-950 text-purple-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white text-lg">🏢 Organizations</h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Internal documentation and knowledge bases.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-cyan-950 text-cyan-400">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white text-lg">📋 HR</h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Employee policies and onboarding documents.
              </p>
            </div>

            {/* Card 4 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-emerald-950 text-emerald-400">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white text-lg">🔬 Research</h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Research papers and technical documentation.
              </p>
            </div>

            {/* Card 5 */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-rose-950 text-rose-400">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white text-lg">📑 Compliance</h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Policies, guidelines, and reference documents.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. EXAMPLE QUESTIONS SECTION */}
      <section id="examples" className="py-20 sm:py-28 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Interactive Prompting
            </h2>
            <p className="mt-3 text-3xl sm:text-4xl font-bold text-white">
              Try asking
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              "What is the minimum attendance requirement?",
              "What are the examination rules?",
              "What skills does Vishwa have?",
              "What is the admission process?",
              "What information is available in this document?"
            ].map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleExampleClick(q)}
                className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/80 text-left transition-all duration-200 group flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <MessageSquareText className="w-5 h-5 text-indigo-400 shrink-0" />
                  <span className="text-sm font-medium text-slate-200 group-hover:text-white">
                    "{q}"
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* 6. TRUST / GROUNDING SECTION */}
      <section className="py-20 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="w-12 h-12 rounded-2xl bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Answers grounded in your documents
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl mx-auto">
            DocuMind AI does not rely on general web knowledge when answering document questions. It retrieves relevant information from your uploaded knowledge base before generating an answer.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Document-grounded answers</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Source references</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Unknown-answer protection</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>No intentional guessing</span>
            </div>
          </div>

        </div>
      </section>

      {/* 7. SIMPLE ARCHITECTURE VISUAL */}
      <section id="architecture" className="py-20 sm:py-28 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              System Design
            </h2>
            <p className="mt-3 text-3xl sm:text-4xl font-bold text-white">
              Simple Architecture Visual
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-center">
            
            {[
              { title: "Documents", desc: "PDF / DOCX / TXT" },
              { title: "Text Extraction", desc: "PyMuPDF Sanitization" },
              { title: "Embeddings", desc: "Sentence Transformers" },
              { title: "Vector Search", desc: "ChromaDB Cosine Match" },
              { title: "Relevant Context", desc: "Top-K Filtering" },
              { title: "AI Response", desc: "OpenRouter LLM" }
            ].map((step, idx) => (
              <React.Fragment key={idx}>
                <div className="w-full md:w-44 p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center">
                  <span className="font-bold text-sm text-white">{step.title}</span>
                  <span className="text-xs text-indigo-300 mt-1">{step.desc}</span>
                </div>
                {idx < 5 && (
                  <ArrowRight className="w-5 h-5 text-slate-600 hidden md:block shrink-0" />
                )}
              </React.Fragment>
            ))}

          </div>

        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12 text-slate-400 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Brain className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-white text-base">DocuMind AI</span>
            <span className="text-slate-600">|</span>
            <span>Intelligent Knowledge Assistant</span>
          </div>
          <p className="text-slate-400">
            Built for document-grounded AI experiences.
          </p>
        </div>
      </footer>

    </div>
  );
}
