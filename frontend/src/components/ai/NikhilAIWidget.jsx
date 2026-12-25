import { useEffect, useRef, useState } from 'react';
import useNikhilAI from '@/hooks/useNikhilAI';
import AIFloatingButton from './AIFloatingButton';
import AIChatPanel from './AIChatPanel';

const NikhilAIWidget = ({
  initialOpen = false,
  initialPrompt = '',
  initialMode = 'popup',
  onInitialPromptConsumed,
  onInitialModeConsumed,
}) => {
  const {
    isOpen,
    messages,
    isLoading,
    isStreaming,
    inputValue,
    isDeepThink,
    setIsDeepThink,
    openPanel,
    closePanel,
    togglePanel,
    sendMessage,
    stopStreaming,
    clearHistory,
    regenerateLastMessage,
    setInputValue,
    handleKeyDown,
    messagesEndRef,
    inputRef,
    hasMessages,
    imageQuota,
    selectedImageModel,
    setSelectedImageModel,
    availableImageModels,
    sessions,
    activeSessionId,
    isSessionsLoading,
    selectSession,
    deleteSession,
    renameSession,
    clearAllSessions,
    createNewChat,
  } = useNikhilAI(false);

  const [panelMode, setPanelMode] = useState(initialMode === 'full' ? 'full' : 'popup');
  const consumedInitialRef = useRef(false);
  const openedInitialRef = useRef(false);

  useEffect(() => {
    if (!initialOpen || openedInitialRef.current) return undefined;
    openedInitialRef.current = true;
    const rafId = window.requestAnimationFrame(() => {
      setPanelMode(initialMode === 'full' ? 'full' : 'popup');
      openPanel();
      onInitialModeConsumed?.();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [initialOpen, initialMode, openPanel, onInitialModeConsumed]);

  useEffect(() => {
    if (consumedInitialRef.current) return;
    const cleaned = typeof initialPrompt === 'string' ? initialPrompt.trim() : '';
    if (cleaned) {
      consumedInitialRef.current = true;
      openPanel();
      sendMessage(cleaned);
      onInitialPromptConsumed?.();
    }
  }, [initialPrompt, openPanel, sendMessage, onInitialPromptConsumed]);

  useEffect(() => {
    const handleOpenEvent = (event) => {
      const promptText = typeof event?.detail?.prompt === 'string' ? event.detail.prompt.trim() : '';
      const nextMode = event?.detail?.mode === 'full' ? 'full' : 'popup';
      setPanelMode(nextMode);
      if (nextMode === 'full') {
        openPanel();
        if (promptText) {
          sendMessage(promptText);
        }
      } else if (promptText) {
        openPanel();
        sendMessage(promptText);
      } else {
        togglePanel();
      }
    };
    window.addEventListener('nikhil-ai:open', handleOpenEvent);
    return () => window.removeEventListener('nikhil-ai:open', handleOpenEvent);
  }, [openPanel, sendMessage, togglePanel]);

  const handleDockTrigger = (promptText = '') => {
    const cleaned = typeof promptText === 'string' ? promptText.trim() : '';
    setPanelMode('popup');
    if (cleaned) {
      openPanel();
      sendMessage(cleaned);
    } else {
      togglePanel();
    }
  };

  return (
    <>
      <AIFloatingButton isOpen={isOpen} onClick={handleDockTrigger} />
      <AIChatPanel
        isOpen={isOpen}
        isStandalone={panelMode === 'full'}
        messages={messages}
        isLoading={isLoading}
        isStreaming={isStreaming}
        inputValue={inputValue}
        hasMessages={hasMessages}
        isDeepThink={isDeepThink}
        onToggleDeepThink={() => setIsDeepThink((prev) => !prev)}
        onClose={closePanel}
        onClear={clearHistory}
        onStop={stopStreaming}
        onRegenerate={regenerateLastMessage}
        onSend={sendMessage}
        onInputChange={setInputValue}
        onKeyDown={handleKeyDown}
        onSuggestedSelect={(question) => {
          sendMessage(question);
        }}
        messagesEndRef={messagesEndRef}
        inputRef={inputRef}
        imageQuota={imageQuota}
        selectedImageModel={selectedImageModel}
        onSelectImageModel={setSelectedImageModel}
        availableImageModels={availableImageModels}
        sessions={sessions}
        activeSessionId={activeSessionId}
        isSessionsLoading={isSessionsLoading}
        onSelectSession={selectSession}
        onDeleteSession={deleteSession}
        onRenameSession={renameSession}
        onClearAllSessions={clearAllSessions}
        onNewChat={createNewChat}
      />
    </>
  );
};

export default NikhilAIWidget;
