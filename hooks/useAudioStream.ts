import { useState, useRef } from "react";

export function useAudioStream(
  onTranscriptUpdate: (text: string, isFinal: boolean) => void,
) {
  const [isRecording, setIsRecording] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const startSystemAudioCapture = async () => {
    try {
      // Prompt user to select screen/tab/system audio OR select virtual mic device
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const socket = new WebSocket(
        "wss://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&interim_results=true",
        ["token", process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY!],
      );

      socket.onopen = () => {
        setIsRecording(true);
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: "audio/webm",
        });
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
            socket.send(event.data);
          }
        };

        // Send audio slices every 250ms for real-time responsiveness
        mediaRecorder.start(250);
      };

      socket.onmessage = (message) => {
        const received = JSON.parse(message.data);
        const transcript = received.channel?.alternatives[0]?.transcript;
        if (transcript) {
          onTranscriptUpdate(transcript, received.is_final);
        }
      };

      socketRef.current = socket;
    } catch (error) {
      console.error("Error starting audio stream:", error);
    }
  };

  const stopSystemAudioCapture = () => {
    mediaRecorderRef.current?.stop();
    socketRef.current?.close();
    setIsRecording(false);
  };

  return { isRecording, startSystemAudioCapture, stopSystemAudioCapture };
}
