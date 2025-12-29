import { Context, Schema } from 'koishi'
import { Config } from './config'
import { TTSService } from './service'
import { apply as commands } from './commands'

export * from './config'

export function apply(ctx: Context, config: Config) {
    ctx.i18n.define('zh-CN', require('./locales/zh-CN'))
    ctx.i18n.define('en-US', require('./locales/en-US'))

    ctx.plugin(TTSService, config)
    ctx.plugin(
        {
            apply: commands,
            inject: ['tts']
        },
        config
    )
}

export * from './service'
export * from './compatible'
export * from './types'
