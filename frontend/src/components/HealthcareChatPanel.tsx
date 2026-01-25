/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import {
  Card,
  Button,
  Text,
  makeStyles,
  tokens,
} from '@fluentui/react-components'
import {
  MicRegular,
  MicOffRegular,
  CallEndRegular,
  DocumentArrowUpRegular,
  HeartPulseRegular,
  ChartMultipleRegular,
} from '@fluentui/react-icons'
import { useRef } from 'react'
import { Message } from '../types'

const useStyles = makeStyles({
  card: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: tokens.spacingVerticalM,
  },
  header: {
    marginBottom: tokens.spacingVerticalM,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    backgroundColor: tokens.colorBrandBackground2,
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  patientInfo: {
    color: tokens.colorNeutralForeground2,
    marginTop: tokens.spacingVerticalXS,
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingVerticalM,
    marginBottom: tokens.spacingVerticalM,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  placeholder: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: tokens.colorNeutralForeground3,
    gap: tokens.spacingVerticalS,
  },
  message: {
    padding: tokens.spacingVerticalS,
    marginBottom: tokens.spacingVerticalS,
    borderRadius: tokens.borderRadiusMedium,
  },
  userMessage: {
    backgroundColor: tokens.colorBrandBackground2,
    marginLeft: '20%',
  },
  assistantMessage: {
    backgroundColor: tokens.colorNeutralBackground2,
    marginRight: '20%',
  },
  controls: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  uploadSection: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    alignItems: 'center',
    padding: tokens.spacingVerticalS,
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusMedium,
    flex: 1,
  },
  hiddenInput: {
    display: 'none',
  },
  vitalsUploaded: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    color: tokens.colorPaletteGreenForeground1,
    padding: tokens.spacingVerticalS,
  },
  endCallButton: {
    backgroundColor: tokens.colorPaletteRedBackground3,
    color: 'white',
    '&:hover': {
      backgroundColor: tokens.colorPaletteRedForeground1,
    },
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    marginTop: tokens.spacingVerticalS,
    color: tokens.colorNeutralForeground3,
  },
  recordingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorPaletteRedForeground1,
  },
  recordingDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: tokens.colorPaletteRedForeground1,
    animation: 'pulse 1.5s infinite',
  },
})

interface Props {
  messages: Message[]
  recording: boolean
  connected: boolean
  vitalsUploaded: boolean
  onToggleRecording: () => void
  onEndCall: () => void
  onUploadVitals: (file: File) => void
  onAnalyze: () => void
}

export function HealthcareChatPanel({
  messages,
  recording,
  connected: _connected,
  vitalsUploaded,
  onToggleRecording,
  onEndCall,
  onUploadVitals,
  onAnalyze,
}: Props) {
  const styles = useStyles()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUploadVitals(file)
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <Card className={styles.card}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <HeartPulseRegular style={{ fontSize: '24px' }} />
          <Text size={500} weight="semibold">
            Daily Health Check-in
          </Text>
        </div>
        <Text size={300} className={styles.patientInfo}>
          Patient: Mr. Tan Ah Kow • Age: 70 • Post-stroke recovery
        </Text>
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {messages.length === 0 ? (
          <div className={styles.placeholder}>
            <HeartPulseRegular style={{ fontSize: '48px' }} />
            <Text size={400} weight="semibold">
              Nurse Joy is ready
            </Text>
            <Text size={200}>
              Your health check-in call is starting...
            </Text>
          </div>
        ) : (
          <>
            {messages
              .slice()
              .reverse()
              .map(msg => (
                <div
                  key={msg.id}
                  className={`${styles.message} ${
                    msg.role === 'user'
                      ? styles.userMessage
                      : styles.assistantMessage
                  }`}
                >
                  <Text size={200} weight="semibold" block style={{ marginBottom: '4px' }}>
                    {msg.role === 'user' ? '👤 Mr. Tan' : '👩‍⚕️ Nurse Joy'}
                  </Text>
                  <Text size={300}>{msg.content}</Text>
                </div>
              ))}
          </>
        )}
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        {/* Mic button */}
        <Button
          appearance={recording ? 'primary' : 'secondary'}
          icon={recording ? <MicOffRegular /> : <MicRegular />}
          onClick={onToggleRecording}
        >
          {recording ? 'Mute' : 'Unmute'}
        </Button>

        {/* Vitals Upload */}
        {!vitalsUploaded ? (
          <div className={styles.uploadSection}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={fileInputRef}
              className={styles.hiddenInput}
            />
            <Button
              appearance="outline"
              icon={<DocumentArrowUpRegular />}
              onClick={handleUploadClick}
            >
              Upload Vitals
            </Button>
            <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
              BP & Heart Rate
            </Text>
          </div>
        ) : (
          <div className={styles.vitalsUploaded}>
            <HeartPulseRegular />
            <Text size={200} weight="semibold">Vitals Uploaded ✓</Text>
          </div>
        )}

        {/* View Report button */}
        <Button
          appearance="secondary"
          icon={<ChartMultipleRegular />}
          onClick={onAnalyze}
          disabled={messages.length === 0}
        >
          View Report
        </Button>

        {/* End Call button */}
        <Button
          appearance="primary"
          icon={<CallEndRegular />}
          onClick={onEndCall}
          className={styles.endCallButton}
        >
          End Call
        </Button>
      </div>

      {/* Recording status */}
      {recording && (
        <div className={styles.status}>
          <div className={styles.recordingIndicator}>
            <div className={styles.recordingDot} />
            <Text size={200}>Call in progress</Text>
          </div>
        </div>
      )}
    </Card>
  )
}
