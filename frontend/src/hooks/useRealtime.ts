/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { useCallback, useEffect, useRef, useState } from 'react'
import { Message } from '../types'

interface RealtimeOptions {
  agentId?: string | null
  onMessage?: (msg: any) => void
  onAudioDelta?: (delta: string) => void
  onTranscript?: (role: 'user' | 'assistant', text: string) => void
}

export function useRealtime(options: RealtimeOptions) {
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const wsRef = useRef<WebSocket | null>(null)
  const audioRecording = useRef<any[]>([])
  const conversationRecording = useRef<any[]>([])
  // Track streaming transcripts for real-time subtitles
  const currentUserTranscript = useRef<{ id: string; text: string } | null>(null)
  const currentAssistantTranscript = useRef<{ id: string; text: string } | null>(null)

  const connect = useCallback(async () => {
    const config = await fetch('/api/config').then(r => r.json())
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(
      `${protocol}//${location.host}${config.ws_endpoint}`
    )

    ws.onopen = () => {
      setConnected(true)
      if (options.agentId) {
        ws.send(
          JSON.stringify({
            type: 'session.update',
            session: { agent_id: options.agentId },
          })
        )
      }
    }

    ws.onmessage = event => {
      const msg = JSON.parse(event.data)
      options.onMessage?.(msg)

      switch (msg.type) {
        case 'response.audio.delta':
          if (msg.delta) {
            options.onAudioDelta?.(msg.delta)
            audioRecording.current.push({
              type: 'assistant',
              data: msg.delta,
              timestamp: new Date().toISOString(),
            })
          }
          break
        // Handle streaming user transcription (real-time subtitles)
        case 'conversation.item.input_audio_transcription.delta':
          if (msg.delta) {
            if (!currentUserTranscript.current) {
              currentUserTranscript.current = { id: crypto.randomUUID(), text: '' }
            }
            currentUserTranscript.current.text += msg.delta
            const streamingUserMsg: Message = {
              id: currentUserTranscript.current.id,
              role: 'user',
              content: currentUserTranscript.current.text,
              timestamp: new Date(),
            }
            setMessages(prev => {
              const existing = prev.findIndex(m => m.id === streamingUserMsg.id)
              if (existing >= 0) {
                const updated = [...prev]
                updated[existing] = streamingUserMsg
                return updated
              }
              return [...prev, streamingUserMsg]
            })
          }
          break
        case 'conversation.item.input_audio_transcription.completed':
          if (msg.transcript) {
            const finalUserId = currentUserTranscript.current?.id || crypto.randomUUID()
            const message: Message = {
              id: finalUserId,
              role: 'user',
              content: msg.transcript,
              timestamp: new Date(),
            }
            setMessages(prev => {
              const existing = prev.findIndex(m => m.id === finalUserId)
              if (existing >= 0) {
                const updated = [...prev]
                updated[existing] = message
                return updated
              }
              return [...prev, message]
            })
            conversationRecording.current.push({
              role: 'user',
              content: msg.transcript,
            })
            options.onTranscript?.('user', msg.transcript)
            currentUserTranscript.current = null
          }
          break
        // Handle streaming assistant transcription (real-time subtitles)
        case 'response.audio_transcript.delta':
          if (msg.delta) {
            if (!currentAssistantTranscript.current) {
              currentAssistantTranscript.current = { id: crypto.randomUUID(), text: '' }
            }
            currentAssistantTranscript.current.text += msg.delta
            const streamingAssistantMsg: Message = {
              id: currentAssistantTranscript.current.id,
              role: 'assistant',
              content: currentAssistantTranscript.current.text,
              timestamp: new Date(),
            }
            setMessages(prev => {
              const existing = prev.findIndex(m => m.id === streamingAssistantMsg.id)
              if (existing >= 0) {
                const updated = [...prev]
                updated[existing] = streamingAssistantMsg
                return updated
              }
              return [...prev, streamingAssistantMsg]
            })
          }
          break
        case 'response.audio_transcript.done':
          if (msg.transcript) {
            const finalAssistantId = currentAssistantTranscript.current?.id || crypto.randomUUID()
            const message: Message = {
              id: finalAssistantId,
              role: 'assistant',
              content: msg.transcript,
              timestamp: new Date(),
            }
            setMessages(prev => {
              const existing = prev.findIndex(m => m.id === finalAssistantId)
              if (existing >= 0) {
                const updated = [...prev]
                updated[existing] = message
                return updated
              }
              return [...prev, message]
            })
            conversationRecording.current.push({
              role: 'assistant',
              content: msg.transcript,
            })
            options.onTranscript?.('assistant', msg.transcript)
            currentAssistantTranscript.current = null
          }
          break
      }
    }

    ws.onclose = () => setConnected(false)
    wsRef.current = ws
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.agentId])

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(typeof data === 'string' ? data : JSON.stringify(data))
    }
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    conversationRecording.current = []
    audioRecording.current = []
  }, [])

  const getRecordings = useCallback(
    () => ({
      conversation: conversationRecording.current,
      audio: audioRecording.current,
    }),
    []
  )

  useEffect(() => {
    connect()
    return () => wsRef.current?.close()
  }, [connect])

  return {
    connected,
    messages,
    send,
    clearMessages,
    getRecordings,
  }
}
