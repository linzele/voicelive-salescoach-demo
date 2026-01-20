/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import {
  Dialog,
  DialogBody,
  DialogSurface,
  Spinner,
  Text,
  makeStyles,
  tokens,
} from '@fluentui/react-components'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AssessmentPanel } from '../components/AssessmentPanel'
import { ChatPanel } from '../components/ChatPanel'
import { ScenarioList } from '../components/ScenarioList'
import { VideoPanel } from '../components/VideoPanel'
import { useAudioPlayer } from '../hooks/useAudioPlayer'
import { useRealtime } from '../hooks/useRealtime'
import { useRecorder } from '../hooks/useRecorder'
import { useScenarios } from '../hooks/useScenarios'
import { useWebRTC } from '../hooks/useWebRTC'
import { api, parseAvatarValue } from '../services/api'
import { Assessment } from '../types'

const useStyles = makeStyles({
  container: {
    width: '100%',
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colorNeutralBackground3,
    padding: tokens.spacingVerticalL,
  },
  mainLayout: {
    width: '95%',
    maxWidth: '1400px',
    height: '90vh',
    display: 'flex',
    gap: tokens.spacingHorizontalL,
  },
  setupDialog: {
    maxWidth: '600px',
    width: '90vw',
  },
  loadingContent: {
    gridColumn: '1 / -1',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    width: '100%',
  },
})

export default function App() {
  const styles = useStyles()
  const [showSetup, setShowSetup] = useState(true)
  const [showLoading, setShowLoading] = useState(false)
  const [showAssessment, setShowAssessment] = useState(false)
  const [currentAgent, setCurrentAgent] = useState<string | null>(null)
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [selectedScenarioData, setSelectedScenarioData] = useState<any>(null)
  const [avatarReady, setAvatarReady] = useState(false)
  const [preloadAgent, setPreloadAgent] = useState<string | null>(null)

  const {
    scenarios,
    serverScenarios,
    customScenarios,
    selectedScenario,
    setSelectedScenario,
    loading,
    getCustomScenario,
    addCustomScenario,
    updateCustomScenario,
    deleteCustomScenario,
  } = useScenarios()
  const { playAudio } = useAudioPlayer()
  const activeScenario =
    selectedScenarioData ||
    scenarios.find(s => s.id === selectedScenario) ||
    null

  // Refs to hold WebRTC functions to avoid closure issues
  const setupWebRTCRef = useRef<((iceServers: any, username?: string, password?: string) => Promise<void>) | null>(null)
  const handleAnswerRef = useRef<((msg: any) => Promise<void>) | null>(null)

  const handleWebRTCMessage = useCallback((msg: any) => {
    console.log('WebRTC message received:', msg.type, msg)
    
    if (msg.type === 'session.updated') {
      const session = msg.session
      console.log('Session updated, avatar config:', session?.avatar)
      
      const servers =
        session?.avatar?.ice_servers ||
        session?.rtc?.ice_servers ||
        session?.ice_servers
      const username =
        session?.avatar?.username ||
        session?.avatar?.ice_username ||
        session?.rtc?.ice_username ||
        session?.ice_username
      const credential =
        session?.avatar?.credential ||
        session?.avatar?.ice_credential ||
        session?.rtc?.ice_credential ||
        session?.ice_credential

      if (servers && setupWebRTCRef.current) {
        console.log('Setting up WebRTC with ICE servers:', servers)
        setupWebRTCRef.current(servers, username, credential)
      } else if (!servers) {
        console.warn('No ICE servers found in session.updated message')
      }
    } else if (msg.type === 'session.avatar.connected') {
      // Handle avatar connected response with server SDP
      console.log('Avatar connected, handling SDP answer')
      setAvatarReady(true)
      if (handleAnswerRef.current) {
        handleAnswerRef.current(msg)
      }
    } else if (
      (msg.server_sdp || msg.sdp || msg.answer) &&
      msg.type !== 'session.update'
    ) {
      console.log('Received SDP answer:', msg.type)
      setAvatarReady(true)
      if (handleAnswerRef.current) {
        handleAnswerRef.current(msg)
      }
    }
  }, [])

  // Use currentAgent if set, otherwise use preloadAgent for avatar initialization
  const activeAgent = currentAgent || preloadAgent

  const { connected, messages, send, clearMessages, getRecordings } =
    useRealtime({
      agentId: activeAgent,
      onMessage: handleWebRTCMessage,
      onAudioDelta: playAudio,
    })

  const sendOffer = useCallback(
    (sdp: string) => {
      send({ type: 'session.avatar.connect', client_sdp: sdp })
    },
    [send]
  )

  const { setupWebRTC, handleAnswer, videoRef } = useWebRTC(sendOffer)
  
  // Update refs so handleWebRTCMessage can access them
  setupWebRTCRef.current = setupWebRTC
  handleAnswerRef.current = handleAnswer

  // Preload avatar on page load - create a default agent to initialize the avatar
  useEffect(() => {
    const preloadAvatar = async () => {
      if (preloadAgent || currentAgent) return // Already loaded
      
      try {
        console.log('Preloading avatar...')
        // Create a default agent with first scenario to initialize avatar
        const { agent_id } = await api.createAgent('scenario1', {
          character: 'lisa',
          style: 'casual-sitting',
          is_photo_avatar: false
        })
        setPreloadAgent(agent_id)
        console.log('Avatar preload agent created:', agent_id)
      } catch (error) {
        console.error('Failed to preload avatar:', error)
      }
    }
    
    // Small delay to let the WebSocket connect first
    const timer = setTimeout(preloadAvatar, 500)
    return () => clearTimeout(timer)
  }, [preloadAgent, currentAgent])

  const sendAudioChunk = useCallback(
    (base64: string) => {
      send({ type: 'input_audio_buffer.append', audio: base64 })
    },
    [send]
  )

  const { recording, toggleRecording, getAudioRecording } =
    useRecorder(sendAudioChunk)

  const handleStart = async (avatarValue: string) => {
    if (!selectedScenario) return

    try {
      const avatarConfig = parseAvatarValue(avatarValue)
      const customScenario = getCustomScenario(selectedScenario)

      const { agent_id } = customScenario
        ? await api.createAgentWithCustomScenario(
            selectedScenario,
            customScenario.name,
            customScenario.description,
            customScenario.scenarioData,
            avatarConfig
          )
        : await api.createAgent(selectedScenario, avatarConfig)

      setCurrentAgent(agent_id)
      setShowSetup(false)
    } catch (error) {
      console.error('Failed to create agent:', error)
    }
  }

  const handleAnalyze = async () => {
    if (!selectedScenario) return

    const recordings = getRecordings()
    const audioData = getAudioRecording()

    if (!recordings.conversation.length) return

    setShowLoading(true)

    try {
      const transcript = recordings.conversation
        .map((m: any) => `${m.role}: ${m.content}`)
        .join('\n')

      const result = await api.analyzeConversation(
        selectedScenario,
        transcript,
        [...audioData, ...recordings.audio],
        recordings.conversation
      )

      setAssessment(result)
      setShowAssessment(true)
    } catch (error) {
      console.error('Analysis failed:', error)
    } finally {
      setShowLoading(false)
    }
  }

  const handleScenarioGenerated = useCallback((scenario: any) => {
    setSelectedScenarioData(scenario)
  }, [])

  return (
    <div className={styles.container}>
      <Dialog
        open={showSetup}
        onOpenChange={(_, data) => setShowSetup(data.open)}
      >
        <DialogSurface className={styles.setupDialog}>
          <DialogBody>
            {loading ? (
              <Spinner label="Loading scenarios..." />
            ) : (
              <ScenarioList
                scenarios={serverScenarios}
                customScenarios={customScenarios}
                selectedScenario={selectedScenario}
                onSelect={setSelectedScenario}
                onStart={handleStart}
                onScenarioGenerated={handleScenarioGenerated}
                onAddCustomScenario={addCustomScenario}
                onUpdateCustomScenario={updateCustomScenario}
                onDeleteCustomScenario={deleteCustomScenario}
              />
            )}
          </DialogBody>
        </DialogSurface>
      </Dialog>

      <Dialog open={showLoading}>
        <DialogSurface>
          <DialogBody>
            <div className={styles.loadingContent}>
              <Spinner size="large" />
              <Text
                size={400}
                weight="semibold"
                block
                style={{ marginTop: tokens.spacingVerticalL }}
              >
                Analyzing Performance...
              </Text>
              <Text
                size={200}
                block
                style={{ marginTop: tokens.spacingVerticalS }}
              >
                This may take up to 30 seconds
              </Text>
            </div>
          </DialogBody>
        </DialogSurface>
      </Dialog>

      <AssessmentPanel
        open={showAssessment}
        assessment={assessment}
        onClose={() => setShowAssessment(false)}
      />

      {!showSetup && (
        <div className={styles.mainLayout}>
          <VideoPanel videoRef={videoRef} />
          <ChatPanel
            messages={messages}
            recording={recording}
            connected={connected}
            canAnalyze={messages.length > 0}
            onToggleRecording={toggleRecording}
            onClear={clearMessages}
            onAnalyze={handleAnalyze}
            scenario={activeScenario}
          />
        </div>
      )}
    </div>
  )
}
