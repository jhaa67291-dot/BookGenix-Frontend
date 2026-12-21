import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '../../config';
import { FaBookOpen, FaPalette, FaCheckCircle, FaSpinner, FaBook, FaScroll, FaGraduationCap, FaAlignLeft, FaCode, FaFeatherAlt, FaNewspaper, FaUniversity, FaBriefcase, FaChild } from 'react-icons/fa';

const bookMeta = {
  title: "The Silent Cosmos",
  subtitle: "A Journey Beyond the Stars",
  author: "Aarav Mehta",
  publisher: "Antigravity Press",
  publishedYear: "2026",
  isbn: "978-3-16-148410-0",
  edition: "First Edition",
  intro: "This book is dedicated to all the explorers of the unknown. An epic journey through the uncharted territories of the universe, discovering secrets that were never meant to be found.",
  coverImage: "https://images.unsplash.com/photo-1618123069754-cd64c230a169?q=80&w=800&auto=format&fit=crop"
};

// Helper to generate dummy text
const generateDummyBook = () => {
  const subtitles = [
    "The Awakening", "A New Dawn", "The Gathering Storm", 
    "Shadows of the Past", "The Hidden City", "Echoes of Eternity",
    "The Forgotten Path", "Beyond the Horizon", "The Final Stand", "Epilogue"
  ];
  
  return Array.from({ length: 15 }).map((_, i) => ({
    id: i + 1,
    title: `Chapter ${i + 1}`,
    subtitle: subtitles[i % subtitles.length],
    // 7 paragraphs total for a chapter
    paragraphs: Array.from({ length: 7 }).map(() => "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui mauris. Vivamus hendrerit arcu sed erat molestie vehicula. Sed auctor neque eu tellus rhoncus ut eleifend nibh porttitor. Ut in nulla enim. Phasellus molestie magna non est bibendum non venenatis nisl tempor. Suspendisse dictum feugiat nisl ut dapibus. Mauris iaculis porttitor posuere. Praesent id metus massa, ut blandit odio. Proin quis tortor orci. Etiam at risus et justo dignissim congue. Donec congue lacinia dui, a porttitor lectus condimentum laoreet. Nunc eu ullamcorper orci.")
  }));
};

// Reusable Page Wrapper to give PDF-like EXACT A4 page feel
const PdfPage = ({ children, tpl, pageNumber, id }) => {
  const isTechnical = tpl === 'technical';
  const pageBg = isTechnical
    ? 'bg-slate-900 text-slate-300'
    : tpl === 'poetry'
      ? 'bg-[#fdfbf7] text-stone-800'
      : tpl === 'storybook'
        ? 'bg-[#fffbf7] text-slate-800'
        : 'bg-white text-slate-800';
  
  return (
    <div id={id} className={`w-[800px] h-[1130px] mx-auto shadow-xl mb-12 flex flex-col relative overflow-hidden transition-all duration-300 ${pageBg}`}>
      {children}
      
      {/* Dynamic Header/Footer (only if pageNumber is provided) */}
      {pageNumber && (
        <div className={`absolute bottom-12 px-16 md:px-24 w-full flex justify-between items-center text-sm ${
          tpl === 'modern' ? 'text-gray-400 font-sans' : 
          tpl === 'classic' ? 'text-gray-500 font-serif' : 
          tpl === 'education' ? 'text-indigo-400 font-sans font-medium' : 
          tpl === 'minimal' ? 'text-gray-400 font-sans tracking-widest uppercase' : 
          tpl === 'storybook' ? 'text-rose-400 font-sans font-semibold' :
          tpl === 'magazine' ? 'text-zinc-500 font-sans uppercase tracking-wider' :
          tpl === 'academic' ? 'text-blue-900/60 font-serif' :
          tpl === 'executive' ? 'text-emerald-700/70 font-sans font-medium' :
          tpl === 'poetry' ? 'text-amber-900/50 font-serif italic' :
          'text-slate-500 font-mono' // technical
        }`}>
          <span>{bookMeta.title}</span>
          <span className="font-bold">
            {tpl === 'classic' ? `- ${pageNumber} -` : 
             tpl === 'minimal' ? String(pageNumber).padStart(2, '0') : 
             tpl === 'technical' ? `[${pageNumber}]` : pageNumber}
          </span>
        </div>
      )}
    </div>
  );
};

// --- AUTOMATIC MS WORD-LIKE PAGINATION COMPONENT ---
const AutoPaginator = ({ dummyBook, tpl, zoomLevel = 0.58, renderCover, renderTitleAndCopyrightPage, renderIntro, renderIndex }) => {
  const [paginatedPages, setPaginatedPages] = useState([]);
  const [isCalculating, setIsCalculating] = useState(true);
  const measureRef = useRef(null);

  // 1. Flatten the book data into independent "blocks" (headings and paragraphs)
  const allBlocks = useMemo(() => {
    let blocks = [];
    dummyBook.forEach(ch => {
      blocks.push({ type: 'heading', chapter: ch, id: `ch-heading-${ch.id}` });
      ch.paragraphs.forEach((p, idx) => {
        blocks.push({ type: 'paragraph', text: p, chapterId: ch.id, pIdx: idx, id: `ch-${ch.id}-p-${idx}` });
      });
    });
    return blocks;
  }, [dummyBook]);

  // 2. Measure the heights of each block and group them into A4 pages automatically
  useEffect(() => {
    setIsCalculating(true);
    
    // Allow React to render the hidden measurement container first
    const timer = setTimeout(() => {
      if (!measureRef.current) return;
      
      const children = Array.from(measureRef.current.children);
      const pages = [];
      let currentPageBlocks = [];
      let currentHeight = 0;
      
      // MAX_HEIGHT is the safe area inside an A4 page (1130px total height - margins and footer space)
      const MAX_HEIGHT = 930; 

      children.forEach((child, index) => {
        const height = child.getBoundingClientRect().height;
        const style = window.getComputedStyle(child);
        const marginTop = parseFloat(style.marginTop) || 0;
        const marginBottom = parseFloat(style.marginBottom) || 0;
        const totalElementHeight = height + Math.max(marginTop, marginBottom); // Margin collapse approximation
        const block = allBlocks[index];

        // 1. Force Page Break if this is a new Chapter Heading
        if (block.type === 'heading' && currentPageBlocks.length > 0) {
          pages.push(currentPageBlocks);
          currentPageBlocks = [];
          currentHeight = 0;
        }

        // 2. Standard Page Overflow Check
        if (currentHeight + totalElementHeight > MAX_HEIGHT && currentPageBlocks.length > 0) {
          
          // MS Word Style Paragraph Splitting Logic
          // If we have at least 60px of space left and it's a paragraph, we split the text
          if (block.type === 'paragraph' && currentHeight < MAX_HEIGHT - 60) {
            const remainingSpace = MAX_HEIGHT - currentHeight;
            // Calculate ratio of how much text can fit in the remaining space
            // (subtracting typical line-height/margins for safety)
            const textHeight = height; 
            const ratio = (remainingSpace - 10) / textHeight; 
            
            if (ratio > 0.1 && ratio < 0.95) { // Only split if it's a meaningful chunk
              const textLength = block.text.length;
              const splitIndexApprox = Math.floor(textLength * ratio);
              
              // Find the nearest space so we don't cut a word in half
              let splitIndex = block.text.lastIndexOf(' ', splitIndexApprox);
              if (splitIndex === -1) splitIndex = splitIndexApprox;

              const part1Text = block.text.substring(0, splitIndex) + '-';
              const part2Text = block.text.substring(splitIndex + 1);

              // Push the first half to the current page
              currentPageBlocks.push({ ...block, text: part1Text, isSplitStart: true, id: `${block.id}-part1` });
              pages.push(currentPageBlocks);
              
              // Push the second half to the next page
              currentPageBlocks = [{ ...block, text: part2Text, isSplitEnd: true, id: `${block.id}-part2` }];
              // Approximate the height of the remaining text on the new page
              currentHeight = (textHeight * (1 - ratio)) + Math.max(marginTop, marginBottom);
              
              return; // Skip normal pushing
            }
          }

          // If not splitting, move the whole block to the next page
          pages.push(currentPageBlocks);
          currentPageBlocks = [];
          currentHeight = 0;
        }

        currentPageBlocks.push(block);
        currentHeight += totalElementHeight;
      });

      // Push the last page
      if (currentPageBlocks.length > 0) {
        pages.push(currentPageBlocks);
      }

      setPaginatedPages(pages);
      setIsCalculating(false);
    }, 150);

    return () => clearTimeout(timer);
  }, [allBlocks, tpl]);

  // Helper to render a specific block based on template
  const renderBlock = (block) => {
    if (block.type === 'heading') {
      const ch = block.chapter;
      return (
        <div key={block.id} className={`mb-10 ${
          tpl === 'modern' ? 'border-t-8 border-blue-600 pt-10' : 
          tpl === 'classic' ? 'pt-10' : 
          tpl === 'education' ? 'pt-10' : 
          tpl === 'minimal' ? 'pt-10 text-center' : 
          tpl === 'storybook' ? 'pt-8' :
          tpl === 'magazine' ? 'border-l-8 border-red-600 pl-6 pt-4' :
          tpl === 'academic' ? 'border-b-2 border-blue-900 pb-6 pt-8' :
          tpl === 'executive' ? 'border-b-4 border-emerald-600 pb-6 pt-8' :
          tpl === 'poetry' ? 'pt-12 text-center' :
          'pt-8'
        }`}>
          {tpl === 'modern' && (
            <>
              <div className="w-16 h-1 bg-red-500 mb-8"></div>
              <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">{ch.title}</h1>
              <h2 className="text-2xl font-light text-blue-600">{ch.subtitle}</h2>
            </>
          )}
          {tpl === 'classic' && (
            <>
              <h1 className="text-5xl font-bold text-slate-900 text-center mb-4 border-b-2 border-slate-800 pb-4">Chapter {ch.id}</h1>
              <h2 className="text-2xl font-italic text-slate-600 text-center italic">{ch.subtitle}</h2>
            </>
          )}
          {tpl === 'education' && (
            <>
              <div className="bg-yellow-100 inline-block px-4 py-1 rounded-full text-yellow-800 font-bold text-sm mb-6">LESSON {ch.id}</div>
              <h1 className="text-4xl font-extrabold text-indigo-700 mb-8">{ch.subtitle}</h1>
              <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-200">
                <h3 className="font-bold text-blue-800 mb-2 flex items-center gap-2">💡 Key Concept</h3>
                <p className="text-blue-900 m-0">Understanding the core principles of {ch.subtitle.toLowerCase()} is essential.</p>
              </div>
            </>
          )}
          {tpl === 'minimal' && (
            <h1 className="text-3xl font-light text-slate-800 tracking-widest uppercase mb-6">
              {String(ch.id).padStart(2, '0')} / {ch.subtitle}
            </h1>
          )}
          {tpl === 'technical' && (
            <>
              <h1 className="text-3xl font-bold text-green-400 mb-6">$ ./start_chapter_{ch.id}.sh</h1>
              <h2 className="text-xl text-blue-400"># {ch.title}: {ch.subtitle}</h2>
            </>
          )}
          {tpl === 'storybook' && (
            <>
              <div className="inline-block px-4 py-1.5 rounded-full bg-rose-100 text-rose-600 font-extrabold text-xs uppercase tracking-widest mb-4">Story {ch.id}</div>
              <h1 className="text-4xl font-black text-rose-600 mb-3">{ch.subtitle}</h1>
              <div className="bg-orange-50 border-2 border-dashed border-orange-300 rounded-2xl p-4 text-orange-800 text-sm font-medium">
                Once upon a time in {ch.subtitle}...
              </div>
            </>
          )}
          {tpl === 'magazine' && (
            <>
              <div className="text-xs font-black uppercase tracking-[0.25em] text-red-600 mb-2">Feature · {ch.title}</div>
              <h1 className="text-5xl font-black text-zinc-900 leading-tight mb-3">{ch.subtitle}</h1>
              <p className="text-base italic text-zinc-500">An in-depth editorial exploration of {ch.subtitle.toLowerCase()}.</p>
            </>
          )}
          {tpl === 'academic' && (
            <>
              <div className="text-xs font-bold uppercase tracking-widest text-blue-900 mb-2">Section {ch.id}.0</div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">{ch.subtitle}</h1>
              <p className="text-sm text-slate-500 italic">Abstract: Methodological review and theoretical foundations.</p>
            </>
          )}
          {tpl === 'executive' && (
            <>
              <div className="inline-block px-3 py-1 rounded bg-emerald-100 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-3">Briefing {ch.id}</div>
              <h1 className="text-4xl font-extrabold text-slate-900 mb-2">{ch.subtitle}</h1>
              <p className="text-sm font-medium text-emerald-700">Executive Summary &amp; Strategic Takeaways</p>
            </>
          )}
          {tpl === 'poetry' && (
            <>
              <div className="text-xs uppercase tracking-[0.3em] text-amber-800/70 mb-3">Part {ch.id}</div>
              <h1 className="text-4xl italic font-normal text-amber-950 mb-4">{ch.subtitle}</h1>
              <div className="w-16 h-px bg-amber-800/30 mx-auto"></div>
            </>
          )}
        </div>
      );
    }

    if (block.type === 'paragraph') {
      return (
        <p key={block.id} className={`
          ${block.isSplitStart ? 'mb-0' : 'mb-6'} 
          ${block.isSplitEnd ? 'mt-0 indent-0' : ''} 
          ${
          tpl === 'classic' ? `text-lg leading-loose text-slate-700 ${!block.isSplitEnd ? 'indent-8' : ''}` :
          tpl === 'education' ? 'text-lg leading-relaxed text-slate-700 font-medium' :
          tpl === 'minimal' ? 'text-md leading-loose text-slate-500 text-justify' :
          tpl === 'technical' ? 'text-base leading-relaxed text-slate-400' :
          tpl === 'storybook' ? 'text-lg leading-loose text-slate-700' :
          tpl === 'magazine' ? 'text-base leading-relaxed text-zinc-800 text-justify' :
          tpl === 'academic' ? 'text-base leading-loose text-slate-800 text-justify' :
          tpl === 'executive' ? 'text-base leading-relaxed text-slate-700' :
          tpl === 'poetry' ? 'text-lg leading-loose text-stone-700 italic' :
          'text-lg leading-relaxed text-slate-600'
        }`}>
          {block.text}
        </p>
      );
    }
  };

  return (
    <div className="w-full relative">
      {/* HIDDEN MEASUREMENT CONTAINER */}
      {isCalculating && (
        <div className="absolute top-0 left-0 w-full flex justify-center pb-32">
          <PdfPage tpl={tpl} id="measure-container">
            <div className={`px-16 md:px-24 pt-16 h-full opacity-0 pointer-events-none ${
              tpl === 'classic' || tpl === 'academic' || tpl === 'magazine' || tpl === 'poetry' ? 'font-serif' : 
              tpl === 'technical' ? 'font-mono' : 'font-sans'
            }`}>
              <div ref={measureRef}>
                {allBlocks.map(block => renderBlock(block))}
              </div>
            </div>
          </PdfPage>
          {/* Loading Overlay */}
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-200/80 backdrop-blur-sm rounded-xl">
             <FaSpinner className="animate-spin text-5xl text-emerald-600 mb-4" />
             <h3 className="text-xl font-bold text-gray-800">Auto-Formatting Pages...</h3>
             <p className="text-gray-500 mt-2">Flowing text to fit perfectly, MS Word style.</p>
          </div>
        </div>
      )}

      {/* ACTUAL VISIBLE RENDERED PAGES */}
      <div
        className={isCalculating ? 'invisible' : 'visible animate-[fadeIn_0.5s_ease-out]'}
        style={{ zoom: zoomLevel }}
      >
        {renderCover(tpl)}
        {renderTitleAndCopyrightPage(tpl)}
        {renderIntro(tpl)}
        {renderIndex(tpl)}
        
        {paginatedPages.map((pageBlocks, pageIndex) => {
          const firstHeadingBlock = pageBlocks.find(b => b.type === 'heading');
          const chapterJumpId = firstHeadingBlock ? `jump-ch-${firstHeadingBlock.chapter.id}` : undefined;
          return (
          <PdfPage key={`auto-page-${pageIndex}`} id={chapterJumpId} tpl={tpl} pageNumber={pageIndex + 4}>
            <div className={`px-16 md:px-24 pt-16 pb-32 h-full overflow-hidden ${
              tpl === 'classic' || tpl === 'academic' || tpl === 'magazine' || tpl === 'poetry' ? 'font-serif' : 
              tpl === 'education' ? 'font-sans relative' : 
              tpl === 'technical' ? 'font-mono' : 'font-sans'
            }`}>
              {tpl === 'education' && <div className="absolute top-0 left-0 bottom-0 w-4 bg-yellow-400"></div>}
              
              <div className={`${tpl === 'education' ? 'pl-8' : ''}`}>
                {pageBlocks.map(block => renderBlock(block))}
              </div>
            </div>
          </PdfPage>
          );
        })}
      </div>
    </div>
  );
};

export default function ClientPanel() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(0.58);
  const [viewportWidth, setViewportWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1280);
  const [activeJump, setActiveJump] = useState('jump-cover');
  const viewerScrollRef = useRef(null);
  
  const dummyBook = generateDummyBook();

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const effectiveZoom = viewportWidth < 768
    ? Math.min(zoomLevel, Math.max(0.32, (viewportWidth - 36) / 800))
    : zoomLevel;

  useEffect(() => {
    fetchTemplates();
  }, []);

  useEffect(() => {
    setActiveJump('jump-cover');
    if (viewerScrollRef.current) {
      viewerScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedTemplate?.id]);

  const handleJumpTo = (jumpId) => {
    setActiveJump(jumpId);
    if (jumpId === 'jump-cover' && viewerScrollRef.current) {
      viewerScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(jumpId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    if (tpl?.id) {
      localStorage.setItem('selectedTemplateId', tpl.id);
    }
  };

  const handleUseThisTemplate = () => {
    if (selectedTemplate?.id) {
      localStorage.setItem('selectedTemplateId', selectedTemplate.id);
    }
    const role = (sessionStorage.getItem('adminRole') || localStorage.getItem('adminRole') || 'client').toLowerCase();
    const base = role === 'superadmin' ? '/superadmin' : '/client';
    navigate(`${base}/library?create=1${selectedTemplate?.id ? `&template=${selectedTemplate.id}` : ''}`);
  };

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/templates`);
      if (response.data.success) {
        setTemplates(response.data.data);
        if (response.data.data.length > 0) {
          const savedId = localStorage.getItem('selectedTemplateId');
          const matched = response.data.data.find(t => t.id === savedId);
          setSelectedTemplate(matched || response.data.data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTemplateIcon = (id) => {
    switch(id) {
      case 'modern': return <FaBook />;
      case 'classic': return <FaScroll />;
      case 'education': return <FaGraduationCap />;
      case 'minimal': return <FaAlignLeft />;
      case 'technical': return <FaCode />;
      case 'storybook': return <FaChild />;
      case 'magazine': return <FaNewspaper />;
      case 'academic': return <FaUniversity />;
      case 'executive': return <FaBriefcase />;
      case 'poetry': return <FaFeatherAlt />;
      default: return <FaBookOpen />;
    }
  };

  const getTemplateVisualMeta = (id) => {
    switch (id) {
      case 'modern':
        return { font: 'Sans', colors: ['#0f172a', '#2563eb', '#10b981'] };
      case 'classic':
        return { font: 'Serif', colors: ['#78350f', '#fef3c7', '#1f2937'] };
      case 'education':
        return { font: 'Sans', colors: ['#4f46e5', '#facc15', '#eef2ff'] };
      case 'minimal':
        return { font: 'Sans', colors: ['#111827', '#9ca3af', '#ffffff'] };
      case 'technical':
        return { font: 'Mono', colors: ['#0f172a', '#4ade80', '#38bdf8'] };
      case 'storybook':
        return { font: 'Sans', colors: ['#e11d48', '#f97316', '#fff7ed'] };
      case 'magazine':
        return { font: 'Serif', colors: ['#dc2626', '#18181b', '#ffffff'] };
      case 'academic':
        return { font: 'Serif', colors: ['#1e3a8a', '#475569', '#eff6ff'] };
      case 'executive':
        return { font: 'Sans', colors: ['#065f46', '#0f172a', '#ecfdf5'] };
      case 'poetry':
        return { font: 'Serif', colors: ['#7c2d12', '#d6c5b3', '#fdfbf7'] };
      default:
        return { font: 'Sans', colors: ['#0B4F35', '#10b981', '#ffffff'] };
    }
  };

  const getTemplateIconClasses = (id, isSelected) => {
    if (isSelected) return 'bg-emerald-100 text-emerald-600 border-emerald-200';
    
    switch(id) {
      case 'modern': return 'bg-blue-50 text-blue-500 border-blue-100 group-hover:bg-blue-100 group-hover:text-blue-600';
      case 'classic': return 'bg-amber-50 text-amber-600 border-amber-100 group-hover:bg-amber-100 group-hover:text-amber-700';
      case 'education': return 'bg-purple-50 text-purple-500 border-purple-100 group-hover:bg-purple-100 group-hover:text-purple-600';
      case 'minimal': return 'bg-slate-100 text-slate-600 border-slate-200 group-hover:bg-slate-200 group-hover:text-slate-700';
      case 'technical': return 'bg-teal-50 text-teal-500 border-teal-100 group-hover:bg-teal-100 group-hover:text-teal-600';
      case 'storybook': return 'bg-rose-50 text-rose-500 border-rose-100 group-hover:bg-rose-100 group-hover:text-rose-600';
      case 'magazine': return 'bg-red-50 text-red-600 border-red-100 group-hover:bg-red-100 group-hover:text-red-700';
      case 'academic': return 'bg-indigo-50 text-indigo-700 border-indigo-100 group-hover:bg-indigo-100 group-hover:text-indigo-800';
      case 'executive': return 'bg-emerald-50 text-emerald-700 border-emerald-100 group-hover:bg-emerald-100 group-hover:text-emerald-800';
      case 'poetry': return 'bg-orange-50 text-amber-800 border-orange-100 group-hover:bg-orange-100 group-hover:text-amber-900';
      default: return 'bg-gray-100 text-gray-500 border-gray-200 group-hover:bg-gray-200';
    }
  };

  const renderCover = (tpl) => (
    <PdfPage id="jump-cover" tpl={tpl}>
      <div className="flex-1 relative flex flex-col justify-center items-center text-center">
        <img src={bookMeta.coverImage} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative z-10 border-4 border-white/30 p-12 backdrop-blur-sm bg-black/40 rounded-xl w-3/4">
          <h1 className="text-5xl md:text-6xl font-black text-white mb-6 uppercase tracking-widest" style={{ fontFamily: tpl === 'classic' ? 'serif' : tpl === 'technical' ? 'monospace' : 'sans-serif' }}>
            {bookMeta.title}
          </h1>
          <div className="w-24 h-1 bg-emerald-500 mx-auto mb-6"></div>
          <h2 className="text-2xl text-gray-200 tracking-wider">By {bookMeta.author}</h2>
        </div>
      </div>
    </PdfPage>
  );

  const renderTitleAndCopyrightPage = (tpl) => (
    <PdfPage id="jump-title" tpl={tpl} pageNumber={1}>
      <div className="flex-1 flex flex-col p-20" style={{ fontFamily: tpl === 'classic' ? 'serif' : tpl === 'technical' ? 'monospace' : 'sans-serif' }}>
        
        {/* Title Section (Top) */}
        <div className="flex flex-col items-center text-center mt-12">
          <h1 className={`text-5xl font-black mb-4 ${tpl === 'technical' ? 'text-blue-400' : 'text-slate-900'}`}>
            {bookMeta.title}
          </h1>
          <h2 className={`text-2xl font-light mb-8 ${tpl === 'technical' ? 'text-green-400' : 'text-slate-600'}`}>
            {bookMeta.subtitle}
          </h2>
          <h3 className={`text-xl font-bold ${tpl === 'technical' ? 'text-gray-300' : 'text-slate-800'}`}>
            {bookMeta.author}
          </h3>
        </div>
        
        <div className="flex-1"></div>
        
        {/* Copyright Section (Bottom) */}
        <div className="text-xs leading-relaxed mt-auto">
          <p className={`mb-3 font-bold ${tpl === 'technical' ? 'text-gray-300' : 'text-gray-800'}`}>
            Copyright © {bookMeta.publishedYear || new Date().getFullYear().toString()} by {bookMeta.author}
          </p>
          <p className={`mb-4 text-justify ${tpl === 'technical' ? 'text-gray-500' : 'text-gray-600'}`}>
            {bookMeta.copyrightText || 'All rights reserved. No part of this publication may be reproduced, distributed, or transmitted in any form or by any means, including photocopying, recording, or other electronic or mechanical methods, without the prior written permission of the publisher, except in the case of brief quotations embodied in critical reviews and certain other noncommercial uses permitted by copyright law.'}
          </p>
          
          <div className="mb-4 space-y-1">
            <p className={`mb-1 ${tpl === 'technical' ? 'text-gray-400' : 'text-gray-700'}`}><strong>Publisher:</strong> {bookMeta.publisher}</p>
            <p className={`mb-1 ${tpl === 'technical' ? 'text-gray-400' : 'text-gray-700'}`}><strong>Edition:</strong> {bookMeta.edition}</p>
            <p className={`mb-1 ${tpl === 'technical' ? 'text-gray-400' : 'text-gray-700'}`}><strong>ISBN:</strong> {bookMeta.isbn}</p>
          </div>
          
          <p className={`${tpl === 'technical' ? 'text-gray-600' : 'text-gray-400'}`}>
            Printed in the United States of America.
          </p>
        </div>

      </div>
    </PdfPage>
  );

  const renderIntro = (tpl) => (
    <PdfPage id="jump-intro" tpl={tpl} pageNumber={2}>
      <div className="flex-1 flex flex-col justify-center items-center text-center p-20">
        <h2 className={`text-4xl font-bold mb-12 ${tpl === 'technical' ? 'text-blue-400' : 'text-gray-800'}`}>Introduction</h2>
        <p className={`text-xl leading-relaxed max-w-2xl italic ${tpl === 'technical' ? 'text-gray-400' : 'text-gray-600 font-serif'}`}>
          "{bookMeta.intro}"
        </p>
      </div>
    </PdfPage>
  );

  const renderIndex = (tpl) => (
    <PdfPage id="jump-index" tpl={tpl} pageNumber={3}>
      <div className="px-16 md:px-24 pt-16 pb-32 h-full overflow-hidden">
        <h2 className={`text-4xl font-extrabold mb-10 border-b-2 pb-4 inline-block ${tpl === 'technical' ? 'text-blue-400 border-blue-400' : 'text-gray-800 border-gray-800'}`}>Table of Contents</h2>
        <div className="space-y-4">
          {dummyBook.map(ch => (
            <div key={`index-${ch.id}`} className={`flex items-end justify-between border-b pb-2 ${tpl === 'technical' ? 'border-slate-700' : 'border-gray-300/50'}`}>
              <span className={`text-lg font-bold ${tpl === 'technical' ? 'text-gray-300' : 'text-gray-700'}`}>{ch.title}: {ch.subtitle}</span>
              {/* Note: In real app, these page numbers would be dynamically mapped to generated pages */}
              <span className={tpl === 'technical' ? 'text-green-400 font-bold' : 'text-emerald-600 font-bold'}>...</span>
            </div>
          ))}
        </div>
      </div>
    </PdfPage>
  );

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-96px)] sm:h-[calc(100vh-110px)] w-full bg-white text-gray-800 font-sans rounded-2xl overflow-hidden shadow-sm border border-gray-200">
      
      {/* Sidebar: Template Selection */}
      <aside className="w-full md:w-72 lg:w-80 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200 flex flex-col max-h-56 md:max-h-none md:h-full z-10 shrink-0">
        <div className="p-4 border-b border-gray-200 bg-gray-50/80 backdrop-blur sticky top-0">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <FaPalette className="text-emerald-600 text-base" />
            Book Templates
          </h2>
          <p className="text-gray-500 text-xs mt-1">Select a design for your book</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
          {loading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          ) : (
            templates.map((tpl) => {
              const visualMeta = getTemplateVisualMeta(tpl.id);
              const isSelected = selectedTemplate?.id === tpl.id;
              return (
                <div 
                  key={tpl.id}
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`relative p-3 rounded-xl cursor-pointer transition-all duration-200 border-2 overflow-hidden group hover:scale-[1.01] ${
                    isSelected 
                      ? 'border-emerald-500 bg-emerald-50 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-base transition-colors duration-300 shadow-sm border ${getTemplateIconClasses(tpl.id, isSelected)}`}>
                      {getTemplateIcon(tpl.id)}
                    </div>
                    <div className="flex-1 overflow-hidden pr-4">
                      <h3 className={`font-bold text-sm truncate ${
                        isSelected ? 'text-emerald-700' : 'text-gray-800'
                      }`}>
                        {tpl.name}
                      </h3>
                      <p className="text-gray-500 text-[10px] leading-tight line-clamp-1">{tpl.description}</p>
                    </div>
                  </div>

                  {/* Color Palette Dots & Font Badge */}
                  <div className="mt-2.5 pt-2 border-t border-gray-100/90 flex items-center justify-between">
                    <div className="flex items-center gap-1.5" title="Theme Color Palette">
                      <span className="text-[10px] text-gray-400 font-medium mr-0.5">Colors:</span>
                      {visualMeta.colors.map((hex, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-full border border-gray-300/80 shadow-2xs inline-block"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      visualMeta.font === 'Serif'
                        ? 'font-serif bg-amber-50 text-amber-800 border-amber-200'
                        : visualMeta.font === 'Mono'
                        ? 'font-mono bg-slate-900 text-emerald-300 border-slate-700'
                        : 'font-sans bg-gray-100 text-gray-700 border-gray-200'
                    }`}>
                      {visualMeta.font}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 text-emerald-500 text-xs">
                      <FaCheckCircle />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Content: Live PDF Viewer */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-gray-200">
        
        <header className="px-4 sm:px-6 py-3 flex flex-col gap-2.5 border-b border-gray-300 bg-white z-20 shadow-sm shrink-0">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight">PDF Viewer</h1>
              <p className="text-gray-500 text-xs mt-0.5">Showing first page &amp; layout for <span className="text-emerald-600 font-semibold">{selectedTemplate?.name}</span> template</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Zoom Controls */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200 text-xs font-semibold">
                {[
                  { label: 'Fit', val: 0.58 },
                  { label: '75%', val: 0.75 },
                  { label: '100%', val: 1 }
                ].map((z) => (
                  <button
                    key={z.label}
                    type="button"
                    onClick={() => setZoomLevel(z.val)}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      zoomLevel === z.val ? 'bg-white text-emerald-700 shadow-xs' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleUseThisTemplate}
                className="px-3 sm:px-4 py-2 text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-md shadow-md shadow-emerald-500/25 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <FaBookOpen />
                <span className="hidden sm:inline">Use This Template</span>
              </button>
            </div>
          </div>

          {/* Quick Page Jump Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mr-1 shrink-0">Jump to:</span>
            {[
              { id: 'jump-cover', label: 'Cover' },
              { id: 'jump-title', label: 'Title' },
              { id: 'jump-intro', label: 'Intro' },
              { id: 'jump-index', label: 'Index' },
              ...dummyBook.slice(0, 6).map(ch => ({ id: `jump-ch-${ch.id}`, label: `Ch ${ch.id}` }))
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJumpTo(item.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer border ${
                  activeJump === item.id
                    ? 'bg-[#18754b] text-white border-[#18754b] shadow-2xs'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        {/* Scrollable Container with Grey Background (PDF Viewer Feel) */}
        <div ref={viewerScrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col items-center z-10 pb-20">
          {selectedTemplate && (
            <div className="w-full max-w-4xl flex justify-center">
              <AutoPaginator 
                dummyBook={dummyBook} 
                tpl={selectedTemplate.id} 
                zoomLevel={effectiveZoom}
                renderCover={renderCover}
                renderTitleAndCopyrightPage={renderTitleAndCopyrightPage}
                renderIntro={renderIntro}
                renderIndex={renderIndex}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
