import React from 'react';
import ForumBoard from '../components/ForumBoard';

export const ForumPage: React.FC = () => {
  return (
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-[85vh]">
      <ForumBoard />
    </div>
  );
};

export default ForumPage;

