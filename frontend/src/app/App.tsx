/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import {
  Button,
  Card,
  Dialog,
  DialogBody,
  DialogSurface,
  Spinner,
  Text,
  makeStyles,
  tokens,
} from '@fluentui/react-components'
import { 
  CallRegular,
  CallEndRegular,
} from '@fluentui/react-icons'
import { useCallback, useEffect, useRef, useState } from 'react'
import { HealthcareAssessmentPanel } from '../components/HealthcareAssessmentPanel'
import { HealthcareChatPanel } from '../components/HealthcareChatPanel'
import { VideoPanel } from '../components/VideoPanel'
import { useAudioPlayer } from '../hooks/useAudioPlayer'
import { useRealtime } from '../hooks/useRealtime'
import { useRecorder } from '../hooks/useRecorder'
import { useWebRTC } from '../hooks/useWebRTC'
import { api } from '../services/api'

const useStyles = makeStyles({
  // Full page start screen - no dialog
  startPage: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  startCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '48px',
    maxWidth: '420px',
    width: '90%',
  },
  logoCircle: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '32px',
    boxShadow: '0 12px 40px rgba(16, 185, 129, 0.35)',
  },
  logoEmoji: {
    fontSize: '56px',
  },
  brandTitle: {
    fontSize: '32px',
    fontWeight: 700,
    color: '#059669',
    marginBottom: '8px',
  },
  brandSubtitle: {
    fontSize: '18px',
    fontWeight: 500,
    color: '#374151',
    marginBottom: '24px',
  },
  description: {
    color: '#6b7280',
    fontSize: '15px',
    lineHeight: 1.6,
    marginBottom: '32px',
  },
  patientBox: {
    backgroundColor: '#f0fdf4',
    border: '2px solid #86efac',
    borderRadius: '16px',
    padding: '20px 32px',
    marginBottom: '32px',
    width: '100%',
  },
  patientLabel: {
    fontSize: '12px',
    color: '#059669',
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    marginBottom: '8px',
  },
  patientName: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#166534',
  },
  patientInfo: {
    fontSize: '14px',
    color: '#22c55e',
    marginTop: '4px',
  },
  callButton: {
    minWidth: '280px',
    height: '56px',
    borderRadius: '28px',
    fontSize: '18px',
    fontWeight: 600,
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    border: 'none',
    color: 'white',
    boxShadow: '0 6px 24px rgba(16, 185, 129, 0.4)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '40px',
    ':hover': {
      boxShadow: '0 8px 32px rgba(16, 185, 129, 0.5)',
    },
  },
  features: {
    display: 'flex',
    gap: '40px',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb',
  },
  feature: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
  },
  featureIcon: {
    fontSize: '24px',
  },
  featureLabel: {
    fontSize: '12px',
    color: '#6b7280',
  },
  // Main layout for call
  container: {
    width: '100%',
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    padding: '0',
    margin: '0',
  },
  mainLayout: {
    width: '95%',
    maxWidth: '1400px',
    height: '90vh',
    display: 'flex',
    gap: tokens.spacingHorizontalL,
  },
  loadingOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    zIndex: 2000,
  },
})

// Healthcare scenario ID
const HEALTHCARE_SCENARIO = 'healthcare'

export default function App() {
  const styles = useStyles()
  const [showStart, setShowStart] = useState(true)
  const [showLoading, setShowLoading] = useState(false)
  const [showAssessment, setShowAssessment] = useState(false)
  const [currentAgent, setCurrentAgent] = useState<string | null>(null)
  const [assessment, setAssessment] = useState<any>(null)
  const [avatarReady, setAvatarReady] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [vitalsUploaded, setVitalsUploaded] = useState(false)
  const [preloadAgent, setPreloadAgent] = useState<string | null>(null)

  const { playAudio } = useAudioPlayer()

  // Refs to hold WebRTC functions
  const setupWebRTCRef = useRef<((iceServers: any, username?: string, password?: string) => Promise<void>) | null>(null)
  const handleAnswerRef = useRef<((msg: any) => Promise<void>) | null>(null)

  const handleWebRTCMessage = useCallback((msg: any) => {
    console.log('WebRTC message received:', msg.type, msg)
    
    if (msg.type === 'session.updated') {
      const session = msg.session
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
        console.log('Setting up WebRTC with ICE servers')
        setupWebRTCRef.current(servers, username, credential)
      }
    } else if (msg.type === 'session.avatar.connected') {
      console.log('Avatar connected')
      setAvatarReady(true)
      if (handleAnswerRef.current) {
        handleAnswerRef.current(msg)
      }
    } else if (
      (msg.server_sdp || msg.sdp || msg.answer) &&
      msg.type !== 'session.update'
    ) {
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
  
  setupWebRTCRef.current = setupWebRTC
  handleAnswerRef.current = handleAnswer

  const sendAudioChunk = useCallback(
    (base64: string) => {
      send({ type: 'input_audio_buffer.append', audio: base64 })
    },
    [send]
  )

  const { recording, toggleRecording, startRecording, stopRecording, getAudioRecording } =
    useRecorder(sendAudioChunk)

  // Track if we've triggered the initial greeting
  const greetingTriggeredRef = useRef(false)

  // Preload avatar on page load
  useEffect(() => {
    const preloadAvatar = async () => {
      if (preloadAgent || currentAgent) return // Already loaded
      
      try {
        console.log('Preloading avatar...')
        const avatarConfig = {
          character: 'lisa',
          style: 'casual-sitting',
          is_photo_avatar: false
        }
        const { agent_id } = await api.createAgent(HEALTHCARE_SCENARIO, avatarConfig)
        setPreloadAgent(agent_id)
        console.log('Avatar preloaded with agent:', agent_id)
      } catch (error) {
        console.error('Failed to preload avatar:', error)
      }
    }
    
    // Small delay to let the page load first
    const timer = setTimeout(preloadAvatar, 500)
    return () => clearTimeout(timer)
  }, [])

  // Trigger avatar to speak first when avatar is ready
  useEffect(() => {
    if (currentAgent && avatarReady && connected && !greetingTriggeredRef.current) {
      greetingTriggeredRef.current = true
      console.log('Avatar is ready, triggering initial greeting...')
      
      // Short delay to ensure everything is ready, then trigger avatar to speak
      const timer = setTimeout(() => {
        // Send response.create to trigger the avatar to speak first
        send({ type: 'response.create' })
        
        // Start recording after avatar speaks (longer delay to let greeting finish)
        setTimeout(() => {
          startRecording()
        }, 5000)
      }, 500)
      
      return () => clearTimeout(timer)
    }
  }, [currentAgent, avatarReady, connected, send, startRecording])

  // Handle start call
  const handleStartCall = async () => {
    setIsStarting(true)
    greetingTriggeredRef.current = false // Reset for new call
    try {
      // Use preloaded agent if available, otherwise create new one
      if (preloadAgent) {
        setCurrentAgent(preloadAgent)
        setShowStart(false)
      } else {
        const avatarConfig = {
          character: 'lisa',
          style: 'casual-sitting',
          is_photo_avatar: false
        }
        
        const { agent_id } = await api.createAgent(HEALTHCARE_SCENARIO, avatarConfig)
        setCurrentAgent(agent_id)
        setShowStart(false)
      }
    } catch (error) {
      console.error('Failed to start call:', error)
    } finally {
      setIsStarting(false)
    }
  }

  // Handle end call
  const handleEndCall = async () => {
    stopRecording()
    await handleAnalyze()
  }

  // Handle vitals upload
  const handleVitalsUpload = async (file: File) => {
    setVitalsUploaded(true)
    // Send a message to the agent that vitals were uploaded
    // The avatar will respond with the "reading" message
    send({
      type: 'conversation.item.create',
      item: {
        type: 'message',
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: '[Mr. Tan has uploaded his blood pressure and heart rate readings from his home monitoring device]'
          }
        ]
      }
    })
    // Trigger response
    send({ type: 'response.create' })
  }

  // Analyze conversation and show report
  const handleAnalyze = async () => {
    const recordings = getRecordings()
    const audioData = getAudioRecording()

    if (!recordings.conversation.length) {
      // Generate default report even without conversation
      setAssessment(getDefaultHealthReport())
      setShowAssessment(true)
      return
    }

    setShowLoading(true)

    try {
      const transcript = recordings.conversation
        .map((m: any) => `${m.role}: ${m.content}`)
        .join('\n')

      const result = await api.analyzeConversation(
        HEALTHCARE_SCENARIO,
        transcript,
        [...audioData, ...recordings.audio],
        recordings.conversation
      )

      // Transform to healthcare format
      const healthReport = transformToHealthReport(result)
      setAssessment(healthReport)
      setShowAssessment(true)
    } catch (error) {
      console.error('Analysis failed:', error)
      // Show default report on error
      setAssessment(getDefaultHealthReport())
      setShowAssessment(true)
    } finally {
      setShowLoading(false)
    }
  }

  // Close assessment and reset
  const handleCloseAssessment = () => {
    setShowAssessment(false)
    setShowStart(true)
    setCurrentAgent(null)
    setVitalsUploaded(false)
    clearMessages()
  }

  return (
    <>
      {/* Start Page - Full screen centered */}
      {showStart && !showAssessment && (
        <div className={styles.startPage}>
          <div className={styles.startCard}>
            <div className={styles.logoCircle}>
              <span className={styles.logoEmoji}>🏥</span>
            </div>
            
            <div className={styles.brandTitle}>Healthier SG</div>
            <div className={styles.brandSubtitle}>AI Health Companion</div>
            
            <div className={styles.description}>
              Daily wellness check-in powered by AI to support your recovery journey
            </div>
            
            <div className={styles.patientBox}>
              <div className={styles.patientLabel}>Today's Patient</div>
              <div className={styles.patientName}>Mr. Tan Ah Kow</div>
              <div className={styles.patientInfo}>Age 70 • Post-stroke Recovery</div>
            </div>

            <Button
              appearance="primary"
              size="large"
              icon={<CallRegular />}
              className={styles.callButton}
              onClick={handleStartCall}
              disabled={isStarting}
            >
              {isStarting ? <Spinner size="tiny" /> : '📞 Start Check-in Call'}
            </Button>

            <div className={styles.features}>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>💬</span>
                <span className={styles.featureLabel}>Voice Chat</span>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>❤️</span>
                <span className={styles.featureLabel}>Vitals Check</span>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>📋</span>
                <span className={styles.featureLabel}>Health Report</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {showLoading && (
        <div className={styles.loadingOverlay}>
          <Spinner size="large" />
          <Text size={500} weight="semibold">Generating Health Report...</Text>
          <Text size={300} style={{ color: '#6b7280' }}>Please wait while we compile the check-in summary</Text>
        </div>
      )}

      {/* Healthcare Assessment Panel */}
      <HealthcareAssessmentPanel
        open={showAssessment}
        assessment={assessment}
        onClose={handleCloseAssessment}
      />

      {/* Main Call Interface */}
      {!showStart && !showAssessment && (
        <div className={styles.container}>
          <div className={styles.mainLayout}>
            <VideoPanel videoRef={videoRef} />
            <HealthcareChatPanel
              messages={messages}
              recording={recording}
              connected={connected}
              vitalsUploaded={vitalsUploaded}
              onToggleRecording={toggleRecording}
              onEndCall={handleEndCall}
              onUploadVitals={handleVitalsUpload}
              onAnalyze={handleAnalyze}
            />
          </div>
        </div>
      )}
    </>
  )
}

// Helper function to get default health report
function getDefaultHealthReport() {
  return {
    overall_score: 82,
    summary: "Mr. Tan completed his daily health check-in with Nurse Joy. Blood pressure is slightly elevated at 136/96 mmHg - recommend monitoring closely and reducing sodium intake. Heart rate is normal at 91 bpm. Overall, patient is in stable condition and recovering well.",
    patient_status: {
      mood: "Good",
      mobility: "Improving",
      diet_compliance: "Good",
      medication_adherence: "Confirmed"
    },
    vitals_recorded: {
      blood_pressure: "136/96 mmHg",
      heart_rate: "91 bpm",
      status: "BP slightly elevated"
    },
    conversation_highlights: [
      "Patient reports feeling good today",
      "No pain or discomfort during arm movements",
      "Eating well and following low sodium diet",
      "Vitals readings are healthy"
    ],
    recommendations: [
      "Continue daily arm and leg exercises",
      "Maintain low sodium diet",
      "Keep monitoring blood pressure daily",
      "Stay hydrated"
    ],
    follow_up_reminders: [
      "📅 Appointment with Dr. Lim next week (Tuesday 10:00 AM)",
      "📞 Next AI check-in tomorrow at 9:00 AM"
    ],
    risk_level: "Low",
    alerts: []
  }
}

// Transform API response to health report format
function transformToHealthReport(apiResult: any) {
  // If the API already returns healthcare format, use it
  if (apiResult.vitals_recorded) {
    return apiResult
  }
  
  // Otherwise, return default with some customization
  return {
    ...getDefaultHealthReport(),
    summary: apiResult.summary || getDefaultHealthReport().summary,
    overall_score: apiResult.overall_score || 88,
  }
}
