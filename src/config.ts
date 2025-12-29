import { Schema } from 'koishi'

export const name = 'tts-base'

export interface Config {
    defaultSpeaker?: string
}

export const Config: Schema<Config> = Schema.object({
    defaultSpeaker: Schema.dynamic('voices').description(
        'Default speaker voice ID / 默认说话人音色'
    )
})

export const usage = `
本插件作为 tts 服务的前置基础插件。
此插件没有包含任何语音服务，它只是一个前置插件。`

export const inject = {
    optional: ['vits']
}
