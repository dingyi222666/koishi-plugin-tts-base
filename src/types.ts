import { h, Session } from 'koishi'
import { TTSService } from './service'

export interface TTSHandler {
    say(input: TTSInput): Promise<h>
    isSupportVoiceId?(voiceId: string | string[]): Promise<boolean>
}

export interface TTSProvider extends TTSHandler {
    provideVoiceIds(): Promise<string[]>
}

export interface TTSInput {
    session?: Session
    input: string | h
    /* for compatibility */
    speaker_id?: string | number
    voiceId?: string
}

declare module 'koishi' {
    interface Context {
        tts: TTSService
    }
}
