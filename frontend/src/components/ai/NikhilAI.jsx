import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AIFloatingButton from './AIFloatingButton';

const NikhilAIWidget = lazy(() => import('./NikhilAIWidget'));

const NikhilAI = () => {
  const location = useLocation();
  const [activated, setActivated] = useState(false);

  const activateWidget = useCallback(() => {
    setActivated(true);
  }, []);

  useEffect(() => {
    if (activated) return undefined;
    window.addEventListener('nikhil-ai:open', activateWidget);
    return () => window.removeEventListener('nikhil-ai:open', activateWidget);
  }, [activated, activateWidget]);

  // Hide AI assistant on admin pages or dedicated /ai page
  if (location.pathname.startsWith('/admin') || location.pathname === '/ai') {
    return null;
  }

  if (!activated) {
    return <AIFloatingButton isOpen={false} onClick={activateWidget} />;
  }

  return (
    <Suspense fallback={null}>
      <NikhilAIWidget initialOpen />
    </Suspense>
  );
};

export default NikhilAI;
