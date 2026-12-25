import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AIFloatingButton from './AIFloatingButton';

const NikhilAIWidget = lazy(() => import('./NikhilAIWidget'));

const NikhilAI = () => {
  const location = useLocation();
  const [activated, setActivated] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [pendingMode, setPendingMode] = useState('popup');

  const activateWidget = useCallback((promptText = '', mode = 'popup') => {
    const cleaned = typeof promptText === 'string' ? promptText.trim() : '';
    const nextMode = mode === 'full' ? 'full' : 'popup';
    if (cleaned) setPendingPrompt(cleaned);
    setPendingMode(nextMode);
    setActivated(true);
  }, []);

  const consumePendingPrompt = useCallback(() => {
    setPendingPrompt('');
  }, []);

  const consumePendingMode = useCallback(() => {
    setPendingMode('popup');
  }, []);

  useEffect(() => {
    if (activated) return undefined;
    const handleOpenEvent = (event) => {
      const promptText = typeof event?.detail?.prompt === 'string' ? event.detail.prompt : '';
      const mode = event?.detail?.mode === 'full' ? 'full' : 'popup';
      activateWidget(promptText, mode);
    };
    window.addEventListener('nikhil-ai:open', handleOpenEvent);
    return () => window.removeEventListener('nikhil-ai:open', handleOpenEvent);
  }, [activated, activateWidget]);

  // Hide AI assistant on admin pages or dedicated /ai page
  if (location.pathname.startsWith('/admin') || location.pathname === '/ai') {
    return null;
  }

  if (!activated) {
    return <AIFloatingButton isOpen={false} onClick={(prompt) => activateWidget(prompt, 'popup')} />;
  }

  return (
    <Suspense fallback={<AIFloatingButton isOpen onClick={() => {}} />}>
      <NikhilAIWidget
        initialOpen
        initialPrompt={pendingPrompt}
        initialMode={pendingMode}
        onInitialPromptConsumed={consumePendingPrompt}
        onInitialModeConsumed={consumePendingMode}
      />
    </Suspense>
  );
};

export default NikhilAI;
