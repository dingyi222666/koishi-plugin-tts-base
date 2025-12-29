import { Context, h } from 'koishi'
import { Config } from './config'

export function apply(ctx: Context, config: Config) {
    ctx.command('tts <text:text>', { checkArgCount: true })
        .option('speaker', '-s <speaker:string>')
        .action(async ({ session, options }, text) => {
            const voiceId = options.speaker ?? config.defaultSpeaker

            if (!voiceId) {
                return session.text('.no-speaker')
            }

            if (!ctx.tts.hasVoiceId(voiceId)) {
                return session.text('.invalid-speaker', [voiceId])
            }

            try {
                const audio = await ctx.tts.say({
                    input: text,
                    voiceId
                })
                return audio
            } catch (e) {
                ctx.logger.error(e)
                return session.text('.generate-failed')
            }
        })
}
