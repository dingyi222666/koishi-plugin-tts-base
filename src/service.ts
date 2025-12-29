import { Context, h, Schema, Service } from 'koishi'
import { Config, TTSHandler, TTSInput, TTSProvider } from '.'

export class TTSService extends Service {
    private _voiceIds: string[] = []

    private _voiceHandlers: TTSHandler[] = []

    private _voiceProvider: TTSProvider[] = []

    constructor(
        public ctx: Context,
        public config: Config
    ) {
        super(ctx, 'tts', true)
        if (!ctx['vits']) {
            ctx.set('vits', this)
        }
    }

    registerVoiceId(id: string) {
        this._voiceIds.push(id)
        this._updateSchema()
        const disposeFn = () => {
            this._voiceIds.splice(this._voiceIds.indexOf(id), 1)
        }
        return this[Context.current].effect(() => disposeFn)
    }

    hasVoiceId(id: string) {
        return this._voiceIds.includes(id)
    }

    getVoiceIds(): Readonly<string[]> {
        return Object.freeze(this._voiceIds)
    }

    registerVoiceIds(voices: string[]) {
        this._voiceIds.push(...voices)
        this._updateSchema()
        const disposeFn = () => {
            for (const voice of voices) {
                this._voiceIds.splice(this._voiceIds.indexOf(voice), 1)
            }
        }
        return this[Context.current].effect(() => disposeFn)
    }

    registerVoiceProvider(provider: TTSProvider) {
        this._voiceProvider.push(provider)
        const disposeFn = () => {
            this._voiceProvider.splice(this._voiceProvider.indexOf(provider), 1)
        }
        return this[Context.current].effect(() => disposeFn)
    }

    registerHandler(handler: TTSHandler | TTSHandler['say']) {
        if (typeof handler === 'function') {
            handler = { say: handler }
        }
        this._voiceHandlers.push(handler)
        const disposeFn = () => {
            this._voiceHandlers.splice(this._voiceHandlers.indexOf(handler), 1)
        }
        return this[Context.current].effect(() => disposeFn)
    }

    async say(input: TTSInput | string): Promise<h> {
        if (typeof input === 'string') {
            input = { input, voiceId: this._voiceIds[0] }
        }

        input.speaker_id = input.voiceId

        await this._lazyInitVoiceProvider()

        for (const handler of this._voiceHandlers) {
            if (
                handler.isSupportVoiceId &&
                !handler.isSupportVoiceId(input.voiceId)
            ) {
                continue
            }
            try {
                return await handler.say(input)
            } catch (error) {}
        }

        if (this.ctx['vits']) {
            return await this.ctx['vits'].say(input)
        }

        throw new Error(
            `voice id ${input.voiceId} not found or generation failed`
        )
    }

    private async _lazyInitVoiceProvider() {
        for (const provider of this._voiceProvider) {
            if (this._voiceHandlers.indexOf(provider) !== -1) {
                continue
            }
            this.registerVoiceIds(await provider.provideVoiceIds())
            this._voiceHandlers.push(provider)
        }
    }

    private _updateSchema() {
        this.ctx.schema.set(
            'voices',
            Schema.union(
                this._voiceIds
                    .map((id) => Schema.const(id))
                    .concat(Schema.const('????').hidden())
            )
        )
    }
}

export abstract class BaseTTSProvider<T = any> implements TTSProvider {
    constructor(
        ctx: Context,
        public config: T
    ) {
        ctx.tts.registerVoiceProvider(this)
    }

    abstract provideVoiceIds(): Promise<string[]>
    abstract say(input: TTSInput): Promise<h>

    async isSupportVoiceId(voiceId: string | string[]): Promise<boolean> {
        return true
    }
}
