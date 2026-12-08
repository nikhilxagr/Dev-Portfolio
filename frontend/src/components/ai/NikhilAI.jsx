import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AIFloatingButton from './AIFloatingButton';

const NikhilAIWidget = lazy(() => import('./NikhilAIWidget'));

const NikhilAI = () => {
  const location = useLocation();
  const [activated, setActivated] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');

  const activateWidget = useCallback((promptText = '') => {
    const cleaned = typeof promptText === 'string' ? promptText.trim() : '';
    if (cleaned) setPendingPrompt(cleaned);
    setActivated(true);
  }, []);

  const consumePendingPrompt = useCallback(() => {
    setPendingPrompt('');
  }, []);

  useEffect(() => {
    if (activated) return undefined;
    const handleOpenEvent = (event) => {
      const promptText = typeof event?.detail?.prompt === 'string' ? event.detail.prompt : '';
      activateWidget(promptText);
    };
    window.addEventListener('nikhil-ai:open', handleOpenEvent);
    return () => window.removeEventListener('nikhil-ai:open', handleOpenEvent);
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
      <NikhilAIWidget
        initialOpen
        initialPrompt={pendingPrompt}
        onInitialPromptConsumed={consumePendingPrompt}
      />
    </Suspense>
  );
};

export default NikhilAI;
