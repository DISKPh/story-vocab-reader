import { useState } from 'react'
import { AddCustomStoryModal } from './components/AddCustomStoryModal'
import { ChapterReader } from './components/ChapterReader'
import { QuizAndSummary } from './components/QuizAndSummary'
import { SpeakingPractice } from './components/SpeakingPractice'
import { StoryLibrary } from './components/StoryLibrary'
import { VocabDrawerModal } from './components/VocabDrawerModal'
import { useAppStore } from './hooks/useAppStore'

export function App() {
  const {
    state,
    allStories,
    stats,
    setSpeechRate,
    setWordStatus,
    recordWordTap,
    recordSentenceRead,
    recordSentenceSpoken,
    recordQuizCompletion,
    addCustomStory,
    deleteCustomStory,
    saveCustomWordMeaning,
  } = useAppStore()

  const [view, setView] = useState('library') // 'library' | 'reader' | 'speaking' | 'quiz'
  const [activeStoryId, setActiveStoryId] = useState(allStories[0]?.id || '')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isVocabDrawerOpen, setIsVocabDrawerOpen] = useState(false)

  const activeStory = allStories.find((s) => s.id === activeStoryId) || allStories[0]

  const navigate = (nextView, storyId) => {
    if (storyId) setActiveStoryId(storyId)
    setView(nextView)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddCustomStory = (newStory) => {
    addCustomStory(newStory)
    setIsAddModalOpen(false)
    navigate('reader', newStory.id)
  }

  const handleDeleteCustomStory = (storyId) => {
    deleteCustomStory(storyId)
    if (activeStoryId === storyId) {
      setActiveStoryId(allStories[0]?.id || '')
      setView('library')
    }
  }

  return (
    <>
      {view === 'library' && (
        <StoryLibrary
          stories={allStories}
          wordStatus={state.wordStatus}
          chapterProgress={state.chapterProgress}
          stats={stats}
          onOpenStory={(id) => navigate('reader', id)}
          onOpenSpeaking={(id) => navigate('speaking', id)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenVocabDrawer={() => setIsVocabDrawerOpen(true)}
          onDeleteCustomStory={handleDeleteCustomStory}
        />
      )}

      {view === 'reader' && activeStory && (
        <ChapterReader
          story={activeStory}
          wordStatus={state.wordStatus}
          chapterProgress={state.chapterProgress[activeStory.id]}
          customDictionary={state.customDictionary}
          speechRate={state.speechRate}
          onSetSpeechRate={setSpeechRate}
          onSetWordStatus={setWordStatus}
          onRecordWordTap={recordWordTap}
          onRecordSentenceRead={recordSentenceRead}
          onSaveCustomWordMeaning={saveCustomWordMeaning}
          onBack={() => navigate('library')}
          onStartSpeaking={() => navigate('speaking', activeStory.id)}
          onStartQuiz={() => navigate('quiz', activeStory.id)}
        />
      )}

      {view === 'speaking' && activeStory && (
        <SpeakingPractice
          story={activeStory}
          speechRate={state.speechRate}
          onSetSpeechRate={setSpeechRate}
          onRecordSentenceSpoken={recordSentenceSpoken}
          onRecordSentenceRead={recordSentenceRead}
          onBackToReader={() => navigate('reader', activeStory.id)}
          onProceedToQuiz={() => navigate('quiz', activeStory.id)}
        />
      )}

      {view === 'quiz' && activeStory && (
        <QuizAndSummary
          story={activeStory}
          wordStatus={state.wordStatus}
          wordPractice={state.wordPractice}
          chapterProgress={state.chapterProgress[activeStory.id]}
          customDictionary={state.customDictionary}
          speechRate={state.speechRate}
          onSetWordStatus={setWordStatus}
          onRecordQuizCompletion={recordQuizCompletion}
          onBackToReader={() => navigate('reader', activeStory.id)}
          onBackToLibrary={() => navigate('library')}
        />
      )}

      {isAddModalOpen && (
        <AddCustomStoryModal
          onClose={() => setIsAddModalOpen(false)}
          onAddStory={handleAddCustomStory}
        />
      )}

      {isVocabDrawerOpen && (
        <VocabDrawerModal
          stories={allStories}
          wordStatus={state.wordStatus}
          customDictionary={state.customDictionary}
          speechRate={state.speechRate}
          onSetWordStatus={setWordStatus}
          onClose={() => setIsVocabDrawerOpen(false)}
        />
      )}
    </>
  )
}

export default App
