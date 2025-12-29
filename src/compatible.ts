import { Context, h, Service } from 'koishi'
import { BaseTTSProvider } from './service'
import { TTSInput, TTSProvider } from './types'

export abstract class VitsCompatible extends Service implements TTSProvider {
    constructor(ctx: Context) {
        super(ctx, 'vits', true)
        ctx.tts.registerVoiceProvider(this)
    }

    abstract provideVoiceIds(): Promise<string[]>
    abstract say(input: TTSInput): Promise<h>

    async isSupportVoiceId(voiceId: string | string[]): Promise<boolean> {
        return true
    }
}
