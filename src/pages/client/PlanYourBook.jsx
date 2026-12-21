import React, { useState, useEffect, useMemo } from 'react';
import {
  FaBookOpen,
  FaMagnifyingGlass,
  FaDownload,
  FaArrowUpRightFromSquare,
  FaXmark,
  FaFilePdf,
  FaLayerGroup,
  FaBookBookmark,
  FaRotateRight,
} from 'react-icons/fa6';

const BOOK_PDFS = [
  {
    id: 'atomic-habits',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self-Help',
    size: '4.9 MB',
    file: 'Atomic habits ( PDFDrive ).pdf',
    description: 'An easy & proven way to build good habits and break bad ones through tiny daily changes.',
    gradient: 'from-emerald-700 via-teal-700 to-emerald-900',
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'ikigai',
    title: 'Ikigai',
    author: 'Héctor García & Francesc Miralles',
    category: 'Self-Help',
    size: '5.5 MB',
    file: 'b444e-ikigai-the-japanese-secret-to-a-long-and-happy-life-hector-garcia-francesc-miralles.pdf',
    description: 'The Japanese secret to a long, purposeful, and happy life.',
    gradient: 'from-cyan-700 via-sky-700 to-slate-900',
    accent: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  },
  {
    id: '7-habits',
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen R. Covey',
    category: 'Productivity',
    size: '1.6 MB',
    file: 'Covey - The 7 habits of highly effective people.pdf',
    description: 'Powerful lessons in personal change, leadership, and lifelong effectiveness.',
    gradient: 'from-slate-700 via-emerald-800 to-slate-900',
    accent: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  {
    id: 'rich-dad-poor-dad',
    title: 'Rich Dad Poor Dad',
    author: 'Robert T. Kiyosaki',
    category: 'Finance',
    size: '0.8 MB',
    file: 'epdf.pub_rich-dad-poor-dad.pdf',
    description: 'What the rich teach their kids about money that the poor and middle class do not.',
    gradient: 'from-purple-800 via-indigo-800 to-slate-900',
    accent: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    id: 'psychology-of-money',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    category: 'Finance',
    size: '3.5 MB',
    file: 'The_Psychology_of_Money_Timeless_lessons_on_wealth_greed_and_happiness.pdf',
    description: 'Timeless lessons on wealth, greed, and happiness.',
    gradient: 'from-amber-700 via-orange-800 to-stone-900',
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    id: 'think-and-grow-rich',
    title: 'Think and Grow Rich',
    author: 'Napoleon Hill',
    category: 'Finance',
    size: '1.2 MB',
    file: 'Think-And-Grow-Rich-Napoleon-Hill.pdf',
    description: 'Classic principles of mindset, persistence, and achieving lasting success.',
    gradient: 'from-yellow-700 via-amber-800 to-zinc-900',
    accent: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  },
  {
    id: 'wings-of-fire',
    title: 'Wings of Fire',
    author: 'A.P.J. Abdul Kalam',
    category: 'Biography',
    size: '2.0 MB',
    file: 'Wings of fire ( PDFDrive ).pdf',
    description: 'An inspiring autobiography of India’s Missile Man and former President.',
    gradient: 'from-blue-800 via-indigo-800 to-slate-900',
    accent: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'harry-potter-1',
    title: "Harry Potter and the Philosopher's Stone",
    author: 'J.K. Rowling',
    category: 'Fiction',
    size: '1.0 MB',
    file: 'harry-potter-and-the-philosophers-stone-by-jk-rowling.pdf',
    description: 'The magical beginning of Harry Potter’s journey at Hogwarts School.',
    gradient: 'from-rose-800 via-red-900 to-slate-950',
    accent: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    id: 'the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    category: 'Classic',
    size: '0.7 MB',
    file: 'the-great-gatsby.pdf',
    description: 'A timeless classic set in the Roaring Twenties exploring ambition and illusion.',
    gradient: 'from-teal-800 via-emerald-900 to-zinc-950',
    accent: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  {
    id: 'the-little-prince',
    title: 'The Little Prince',
    author: 'Antoine de Saint-Exupéry',
    category: 'Classic',
    size: '2.1 MB',
    file: 'TheLittlePrince.pdf',
    description: 'A poetic tale about friendship, imagination, and seeing with the heart.',
    gradient: 'from-sky-700 via-blue-800 to-indigo-950',
    accent: 'bg-sky-50 text-sky-700 border-sky-200',
  },
];

const getPdfUrl = (fileName) => `/books/${encodeURIComponent(fileName)}`;

export default function PlanYourBook() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewBook, setPreviewBook] = useState(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(BOOK_PDFS.map((b) => b.category)))],
    []
  );

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BOOK_PDFS.filter((book) => {
      const matchesCategory =
        selectedCategory === 'All' || book.category === selectedCategory;
      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  // Close preview modal with Escape key
  useEffect(() => {
    if (!previewBook) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewBook(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewBook]);

  return (
    <div className="w-full max-w-7xl mx-auto pb-10">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-5 sm:p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0C573A] to-emerald-600 text-white flex items-center justify-center shadow-md shrink-0">
              <FaBookBookmark className="text-xl" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
                Reference Books Collection
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Browse, read, and download PDF books to inspire and plan your next book.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, author, category..."
                className="w-full sm:w-72 pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all"
              />
            </div>
            <div className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold shrink-0">
              <FaLayerGroup className="text-xs" />
              <span>
                {filteredBooks.length} / {BOOK_PDFS.length} Books
              </span>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-gray-100">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${active
                  ? 'bg-[#0C573A] text-white border-[#0C573A] shadow-xs'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                  }`}
              >
                {cat}
              </button>
            );
          })}
          {(search || selectedCategory !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
              }}
              className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <FaRotateRight className="text-[10px]" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredBooks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs py-16 px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3 text-2xl">
            <FaFilePdf />
          </div>
          <h3 className="text-lg font-bold text-gray-800">No matching books found</h3>
          <p className="text-sm text-gray-500 mt-1">
            Try changing your search keyword or selecting another category.
          </p>
        </div>
      ) : (
        /* Books Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredBooks.map((book) => {
            const pdfUrl = getPdfUrl(book.file);
            return (
              <div
                key={book.id}
                className="group bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
              >
                {/* Styled Book Cover Header */}
                <div
                  onClick={() => setPreviewBook(book)}
                  className={`relative h-44 bg-gradient-to-br ${book.gradient} p-5 flex flex-col justify-between text-white cursor-pointer overflow-hidden`}
                >
                  <div className="absolute -right-6 -bottom-8 opacity-10 pointer-events-none">
                    <FaBookOpen className="text-[120px]" />
                  </div>
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-xs border border-white/20 text-[10px] font-bold uppercase tracking-wider">
                      {book.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/25 text-[10px] font-semibold">
                      <FaFilePdf className="text-red-300" />
                      {book.size}
                    </span>
                  </div>

                  <div className="relative">
                    <h3 className="text-lg font-extrabold leading-snug line-clamp-2 drop-shadow-xs">
                      {book.title}
                    </h3>
                    <p className="text-xs text-white/80 font-medium mt-1 truncate">
                      {book.author}
                    </p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                    {book.description}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setPreviewBook(book)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#0C573A] hover:bg-[#09442D] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <FaBookOpen className="text-[11px]" />
                      Read PDF
                    </button>

                    <a
                      href={pdfUrl}
                      download={book.file}
                      title="Download PDF"
                      className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors shrink-0"
                    >
                      <FaDownload className="text-xs" />
                    </a>

                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in new tab"
                      className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 transition-colors shrink-0"
                    >
                      <FaArrowUpRightFromSquare className="text-xs" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PDF Reader Modal */}
      {previewBook && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
          onClick={() => setPreviewBook(null)}
        >
          <div
            className="bg-white w-full max-w-6xl h-[92vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#0C573A] to-[#0A462F] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-extrabold truncate">
                  {previewBook.title}
                </h3>
                <p className="text-xs text-emerald-100/85 truncate">
                  {previewBook.author} • {previewBook.category} • {previewBook.size}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={getPdfUrl(previewBook.file)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors border border-white/15"
                >
                  <FaArrowUpRightFromSquare className="text-[11px]" />
                  New Tab
                </a>
                <a
                  href={getPdfUrl(previewBook.file)}
                  download={previewBook.file}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold transition-colors"
                >
                  <FaDownload className="text-[11px]" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewBook(null)}
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-red-500/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Close Reader (Esc)"
                >
                  <FaXmark className="text-base" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Frame */}
            <div className="flex-1 bg-gray-100">
              <iframe
                src={getPdfUrl(previewBook.file)}
                title={previewBook.title}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
