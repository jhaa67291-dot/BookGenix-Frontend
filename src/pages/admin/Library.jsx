import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import MyLibraryComponent from '../../components/MyLibrary';
import Generator from './Generator';

export default function Library() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showGenerator, setShowGenerator] = useState(
    Boolean(searchParams.get('bookId') || searchParams.get('create'))
  );

  useEffect(() => {
    if (searchParams.get('bookId') || searchParams.get('create')) {
      setShowGenerator(true);
    }
  }, [searchParams]);

  const handleOpenBook = (id) => {
    setSearchParams({ bookId: id });
    setShowGenerator(true);
  };

  const handleCreateNew = () => {
    setSearchParams({ create: '1' });
    setShowGenerator(true);
  };

  const handleBackToLibrary = () => {
    setSearchParams({});
    setShowGenerator(false);
  };

  if (showGenerator) {
    return <Generator onBackToLibrary={handleBackToLibrary} />;
  }

  return (
    <div className="w-full flex flex-col space-y-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-4 sm:p-6 overflow-hidden">
        <MyLibraryComponent onOpenBook={handleOpenBook} onCreateNew={handleCreateNew} />
      </div>
    </div>
  );
}
