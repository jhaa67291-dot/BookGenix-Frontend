import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { API } from '../config';
import {
  FaBookOpen, FaBars, FaXmark, FaSun, FaMoon, FaChevronLeft, FaChevronRight, FaSpinner
} from 'react-icons/fa6';

export default function PublicBookReader() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [readerTheme, setReaderTheme] = useState('light'); // 'light' | 'sepia' | 'dark'
  const [fontSize, setFontSize] = useState(16);
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API}/books/${id}`);
        if (res.data?.success && res.data?.data) {
          const doc = res.data.data;
          const content = doc.structuredContent || doc;
          setBook({
            ...content,
            title: content.title || doc.title || 'Untitled Book',
            author: content.author || doc.author || 'Author',
            coverImage: content.coverImage || doc.coverImage || '',
            chapters: content.chapters || []
          });
        } else {
          setError('Book not found.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load this book.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchBook();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F6] flex flex-col items-center justify-center p-6 text-center">
        <FaSpinner className="animate-spin text-4xl text-[#0B4F35] mb-3" />
        <p className="text-sm font-semibold text-gray-600">Opening Digital Book Reader...</p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-[#F4F7F6] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-8 max-w-md w-full">
          <FaBookOpen className="text-4xl text-gray-400 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-gray-900 mb-1">Book Unavailable</h1>
          <p className="text-sm text-gray-500">{error || 'This book could not be found.'}</p>
        </div>
      </div>
    );
  }

  const chapters = book.chapters || [];
  const currentChapter = chapters[activeChapterIdx] || null;

  const themeBg =
    readerTheme === 'dark'
      ? 'bg-slate-950 text-slate-200'
      : readerTheme === 'sepia'
        ? 'bg-[#f8f1e4] text-stone-800'
        : 'bg-[#F4F7F6] text-slate-800';

  const cardBg =
    readerTheme === 'dark'
      ? 'bg-slate-900 border-slate-800 text-slate-200'
      : readerTheme === 'sepia'
        ? 'bg-[#fdf8ee] border-amber-200/70 text-stone-800'
        : 'bg-white border-gray-200/80 text-slate-800';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${themeBg}`}>
      {/* Sticky Top Reader Bar */}
      <header className="sticky top-0 z-30 bg-[#0B4F35] text-white shadow-md px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setTocOpen(true)}
            className="lg:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer"
            title="Chapters"
          >
            <FaBars className="text-sm" />
          </button>
          <FaBookOpen className="text-emerald-300 text-lg shrink-0 hidden sm:block" />
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold truncate">{book.title}</h1>
            <p className="text-[11px] text-emerald-200 truncate">By {book.author}</p>
          </div>
        </div>

        {/* Reading Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(13, s - 1))}
              className="px-2 py-1 rounded hover:bg-white/15 cursor-pointer"
              title="Decrease text size"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(22, s + 1))}
              className="px-2 py-1 rounded hover:bg-white/15 cursor-pointer"
              title="Increase text size"
            >
              A+
            </button>
          </div>

          <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setReaderTheme('light')}
              className={`p-1.5 rounded cursor-pointer ${readerTheme === 'light' ? 'bg-white text-[#0B4F35]' : 'text-white/80'}`}
              title="Light Mode"
            >
              <FaSun />
            </button>
            <button
              type="button"
              onClick={() => setReaderTheme('sepia')}
              className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${readerTheme === 'sepia' ? 'bg-amber-200 text-amber-950' : 'text-white/80'}`}
              title="Sepia Paper"
            >
              S
            </button>
            <button
              type="button"
              onClick={() => setReaderTheme('dark')}
              className={`p-1.5 rounded cursor-pointer ${readerTheme === 'dark' ? 'bg-slate-800 text-emerald-300' : 'text-white/80'}`}
              title="Dark Mode"
            >
              <FaMoon />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile TOC Drawer */}
      {tocOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setTocOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white text-slate-800 h-full flex flex-col shadow-2xl">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-[#0B4F35] text-white">
              <span className="font-bold text-sm">Table of Contents</span>
              <button type="button" onClick={() => setTocOpen(false)} className="p-1 cursor-pointer">
                <FaXmark />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {chapters.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveChapterIdx(idx);
                    setTocOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    activeChapterIdx === idx
                      ? 'bg-emerald-600 text-white'
                      : 'hover:bg-emerald-50 text-slate-700'
                  }`}
                >
                  {ch.chapterNumber || idx + 1}. {ch.title}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Reader Layout */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8 flex flex-col lg:flex-row gap-6">
        {/* Desktop Chapter Sidebar */}
        <aside className={`hidden lg:flex w-72 shrink-0 flex-col rounded-2xl border p-4 h-fit sticky top-20 ${cardBg}`}>
          {book.coverImage && (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-44 object-cover rounded-xl mb-4 shadow-sm"
            />
          )}
          <h2 className="text-xs font-extrabold uppercase tracking-wider opacity-60 mb-3">
            Chapters ({chapters.length})
          </h2>
          <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
            {chapters.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveChapterIdx(idx);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeChapterIdx === idx
                    ? 'bg-[#0B4F35] text-white shadow-sm'
                    : 'hover:bg-emerald-500/10 opacity-85'
                }`}
              >
                {ch.chapterNumber || idx + 1}. {ch.title}
              </button>
            ))}
          </div>
        </aside>

        {/* Chapter Reading Pane */}
        <main className={`flex-1 min-w-0 rounded-2xl border p-5 sm:p-8 md:p-10 shadow-sm ${cardBg}`}>
          {currentChapter ? (
            <>
              <div className="border-b border-current/10 pb-5 mb-6">
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-600 mb-2">
                  Chapter {currentChapter.chapterNumber || activeChapterIdx + 1}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {currentChapter.title}
                </h2>
                {currentChapter.summary && (
                  <p className="mt-3 text-sm opacity-75 italic leading-relaxed">
                    {currentChapter.summary}
                  </p>
                )}
              </div>

              <div className="space-y-7" style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}>
                {(currentChapter.sections || []).map((sec, sIdx) => (
                  <section key={sIdx} className="space-y-3">
                    {sec.heading && (
                      <h3 className="text-lg sm:text-xl font-bold opacity-95">{sec.heading}</h3>
                    )}
                    <div
                      className="section-body-content opacity-90"
                      dangerouslySetInnerHTML={{ __html: sec.content || '' }}
                    />
                  </section>
                ))}
              </div>

              {/* Prev / Next Chapter Bar */}
              <div className="mt-10 pt-6 border-t border-current/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeChapterIdx === 0}
                  onClick={() => {
                    setActiveChapterIdx((i) => Math.max(0, i - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-current/20 hover:bg-emerald-500/10 disabled:opacity-35 flex items-center gap-1.5 cursor-pointer"
                >
                  <FaChevronLeft className="text-[10px]" /> Previous
                </button>
                <span className="text-xs font-semibold opacity-60">
                  {activeChapterIdx + 1} / {chapters.length}
                </span>
                <button
                  type="button"
                  disabled={activeChapterIdx >= chapters.length - 1}
                  onClick={() => {
                    setActiveChapterIdx((i) => Math.min(chapters.length - 1, i + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B4F35] text-white hover:bg-emerald-800 disabled:opacity-35 flex items-center gap-1.5 cursor-pointer"
                >
                  Next <FaChevronRight className="text-[10px]" />
                </button>
              </div>
            </>
          ) : (
            <p className="text-center opacity-60 py-12">No chapters available in this book.</p>
          )}
        </main>
      </div>
    </div>
  );
}
