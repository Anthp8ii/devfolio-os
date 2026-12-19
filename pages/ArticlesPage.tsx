import React from 'react';
import InsightsPage from './InsightsPage';
import { Article } from '../types';

interface ArticlesPageProps {
  initialArticle?: Article | null;
}

export const ArticlesPage: React.FC<ArticlesPageProps> = ({ initialArticle = null }) => {
  return <InsightsPage initialTab="articles" initialArticle={initialArticle} />;
};

export default ArticlesPage;
