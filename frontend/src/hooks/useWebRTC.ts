/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { useRef, useCallback, useEffect } from 'react'

export function useWebRTC(onSendOffer: (sdp: string) => void) {
  const pcRef = useRef<RTCPeerConnection | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const setupWebRTC = useCallback(
    async (iceServers: any, username?: string, password?: string) => {
      // Close existing connection if any
      if (pcRef.current) {
        pcRef.current.close()
        pcRef.current = null
      }

      let servers = Array.isArray(iceServers)
        ? iceServers
        : [{ urls: iceServers }]
      if (username && password) {
        servers = servers.map(s => ({
          urls: typeof s === 'string' ? s : s.urls,
          username,
          credential: password,
          credentialType: 'password' as const,
        }))
      }

      console.log('Creating RTCPeerConnection with servers:', servers)

      const pc = new RTCPeerConnection({
        iceServers: servers,
        bundlePolicy: 'max-bundle',
      })

      pc.onicecandidate = e => {
        if (!e.candidate && pc.localDescription) {
          console.log('ICE gathering complete, sending offer')
          const sdp = btoa(
            JSON.stringify({
              type: 'offer',
              sdp: pc.localDescription.sdp,
            })
          )
          onSendOffer(sdp)
        }
      }

      pc.oniceconnectionstatechange = () => {
        console.log('ICE connection state:', pc.iceConnectionState)
      }

      pc.onconnectionstatechange = () => {
        console.log('Connection state:', pc.connectionState)
      }

      pc.ontrack = e => {
        console.log('Received track:', e.track.kind, e.streams)
        if (e.track.kind === 'video' && videoRef.current) {
          console.log('Setting video source')
          videoRef.current.srcObject = e.streams[0]
          videoRef.current.play().catch(err => {
            console.warn('Video autoplay failed:', err)
          })
        } else if (e.track.kind === 'audio') {
          console.log('Received audio track for lip sync')
          // Audio is handled separately via WebSocket for the actual playback
          // The WebRTC audio is for avatar lip sync
          const audio = document.createElement('audio')
          audio.srcObject = e.streams[0]
          audio.autoplay = true
          audio.style.display = 'none'
          document.body.appendChild(audio)
        }
      }

      pc.addTransceiver('video', { direction: 'recvonly' })
      pc.addTransceiver('audio', { direction: 'recvonly' })

      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      pcRef.current = pc
    },
    [onSendOffer]
  )

  const handleAnswer = useCallback(async (msg: any) => {
    if (!pcRef.current) {
      console.warn('No peer connection when handling answer')
      return
    }
    if (pcRef.current.signalingState !== 'have-local-offer') {
      console.warn('Invalid signaling state for answer:', pcRef.current.signalingState)
      return
    }

    let sdp: string | undefined
    
    if (msg.server_sdp) {
      try {
        const parsed = JSON.parse(atob(msg.server_sdp))
        sdp = parsed.sdp
      } catch (e) {
        console.error('Failed to parse server_sdp:', e)
      }
    } else {
      sdp = msg.sdp || msg.answer
    }

    if (sdp) {
      console.log('Setting remote description (answer)')
      await pcRef.current.setRemoteDescription({ type: 'answer', sdp })
      console.log('Remote description set successfully')
    } else {
      console.warn('No SDP found in answer message:', msg)
    }
  }, [])

  useEffect(() => {
    return () => {
      pcRef.current?.close()
    }
  }, [])

  return {
    setupWebRTC,
    handleAnswer,
    videoRef,
  }
}
