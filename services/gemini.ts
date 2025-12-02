import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { SYSTEM_INSTRUCTION_INTERVIEWER } from '../constants';
import { UserProfile } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Audio Encoding/Decoding Helpers ---

function floatTo16BitPCM(input: Float32Array): ArrayBuffer {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return output.buffer;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// --- Live Client Class ---

export class LiveInterviewClient {
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private sessionPromise: Promise<any> | null = null; // Using any for session type to avoid deep import issues
  private nextStartTime = 0;
  private isConnected = false;

  constructor(
    private onTranscriptUpdate: (text: string, isUser: boolean) => void,
    private onStatusChange: (status: 'connected' | 'disconnected' | 'error') => void
  ) {}

  async connect(systemInstruction: string = SYSTEM_INSTRUCTION_INTERVIEWER) {
    try {
      this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      this.sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: systemInstruction,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: this.handleOpen.bind(this),
          onmessage: this.handleMessage.bind(this),
          onclose: () => this.onStatusChange('disconnected'),
          onerror: (err) => {
            console.error(err);
            this.onStatusChange('error');
          }
        }
      });
      
    } catch (error) {
      console.error("Failed to connect live client", error);
      this.onStatusChange('error');
    }
  }

  private handleOpen() {
    this.isConnected = true;
    this.onStatusChange('connected');
    
    if (!this.inputAudioContext || !this.mediaStream) return;

    this.source = this.inputAudioContext.createMediaStreamSource(this.mediaStream);
    this.processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      if (!this.isConnected) return;
      const inputData = e.inputBuffer.getChannelData(0);
      const pcm16 = floatTo16BitPCM(inputData);
      const base64 = arrayBufferToBase64(pcm16);

      this.sessionPromise?.then(session => {
        session.sendRealtimeInput({
          media: {
            mimeType: 'audio/pcm;rate=16000',
            data: base64
          }
        });
      });
    };

    this.source.connect(this.processor);
    this.processor.connect(this.inputAudioContext.destination);
  }

  private async handleMessage(message: LiveServerMessage) {
    // Handle Audio Output
    const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (audioData && this.outputAudioContext) {
      this.nextStartTime = Math.max(this.outputAudioContext.currentTime, this.nextStartTime);
      
      const audioBytes = base64ToUint8Array(audioData);
      const audioBuffer = await this.decodeAudioData(audioBytes, this.outputAudioContext);
      
      const source = this.outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.outputAudioContext.destination);
      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
    }

    // Handle Transcripts
    if (message.serverContent?.outputTranscription?.text) {
      this.onTranscriptUpdate(message.serverContent.outputTranscription.text, false);
    }
    if (message.serverContent?.inputTranscription?.text) {
        this.onTranscriptUpdate(message.serverContent.inputTranscription.text, true);
    }

    // Handle Interruptions
    if (message.serverContent?.interrupted) {
        this.nextStartTime = 0;
        // In a real app we would stop currently playing nodes here
    }
  }

  private async decodeAudioData(data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> {
    // Raw PCM 16-bit to float
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  }

  async disconnect() {
    this.isConnected = false;
    
    try {
      this.source?.disconnect();
      this.processor?.disconnect();
    } catch (e) {
      console.warn("Error disconnecting nodes", e);
    }

    this.mediaStream?.getTracks().forEach(t => t.stop());

    if (this.inputAudioContext && this.inputAudioContext.state !== 'closed') {
      try {
        await this.inputAudioContext.close();
      } catch (e) {
        console.warn("Error closing input audio context", e);
      }
    }

    if (this.outputAudioContext && this.outputAudioContext.state !== 'closed') {
      try {
        await this.outputAudioContext.close();
      } catch (e) {
        console.warn("Error closing output audio context", e);
      }
    }
    
    this.onStatusChange('disconnected');
  }
}

// --- Traditional AI Helpers ---

export async function generateCandidateSummary(transcript: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Summarize this recruitment interview transcript into a concise profile summary for a recruiter. Focus on skills, experience, and english proficiency. \n\n Transcript: ${transcript}`,
        });
        return response.text || "No summary available.";
    } catch (e) {
        console.error("Summary gen failed", e);
        return "Summary generation failed.";
    }
}

export async function extractProfileFromTranscript(transcript: string): Promise<UserProfile> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extract the following user profile information from the transcript below. Return a JSON object.
      
      Transcript: ${transcript}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            location: { type: Type.STRING },
            role: { type: Type.STRING },
            yearsExperience: { type: Type.NUMBER },
            education: { type: Type.STRING },
            targetCountries: { type: Type.ARRAY, items: { type: Type.STRING } },
            languages: { type: Type.ARRAY, items: { type: Type.STRING } },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            bio: { type: Type.STRING, description: "A short professional summary based on the transcript" }
          },
          required: ['name', 'role']
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return {
      name: data.name || '',
      location: data.location || '',
      role: data.role || '',
      yearsExperience: data.yearsExperience || 0,
      education: data.education || '',
      targetCountries: data.targetCountries || [],
      languages: data.languages || [],
      email: data.email || '',
      phone: data.phone || '',
      bio: data.bio || ''
    };
  } catch (e) {
    console.error("Profile extraction failed", e);
    throw new Error("Failed to create profile");
  }
}