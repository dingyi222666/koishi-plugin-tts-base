# koishi-plugin-tts-base

[![npm](https://img.shields.io/npm/v/koishi-plugin-tts-base?style=flat-square)](https://www.npmjs.com/package/koishi-plugin-tts-base)

TTS 服务的前置基础插件，为 Koishi 提供统一的 TTS 服务接口。

## 功能

- 提供统一的 `ctx.tts` 服务接口
- 支持多个 TTS Provider 同时注册
- 动态音色选择（配置界面自动显示可用音色）
- 兼容旧版 `vits` 服务
- 内置 `tts` 命令，支持 `-s` 选项选择音色

## 用户使用

```
tts <文本>              # 使用默认音色朗读
tts <文本> -s <音色>    # 使用指定音色朗读
```

## 开发者指南

### 注册 TTS Provider

推荐使用 `BaseTTSProvider` 基类来实现你的 TTS Provider：

```typescript
import { Context, h } from 'koishi'
import { BaseTTSProvider, TTSInput } from 'koishi-plugin-tts-base'

export interface Config {
    // 你的配置
}

class MyTTSProvider extends BaseTTSProvider<Config> {
    constructor(ctx: Context, config: Config) {
        super(ctx, config)
    }

    async provideVoiceIds(): Promise<string[]> {
        // 返回你的 TTS 服务支持的音色列表
        return ['voice1', 'voice2', 'voice3']
    }

    async say(input: TTSInput): Promise<h> {
        const text = input.input.toString()
        const voiceId = input.voiceId

        // 调用你的 TTS 服务生成音频
        const audioBuffer = await this.generateAudio(text, voiceId)

        return h.audio(audioBuffer, 'audio/wav')
    }

    async isSupportVoiceId(voiceId: string): Promise<boolean> {
        // 可选：判断是否支持该音色
        return ['voice1', 'voice2', 'voice3'].includes(voiceId)
    }

    private async generateAudio(
        text: string,
        voiceId: string
    ): Promise<Buffer> {
        // 实现你的音频生成逻辑
    }
}

export function apply(ctx: Context, config: Config) {
    ctx.plugin(MyTTSProvider, config)
}

export const inject = ['tts']
```

### 手动注册（不使用基类）

如果你需要更灵活的控制，可以手动注册：

```typescript
import { Context } from 'koishi'
import { TTSProvider } from 'koishi-plugin-tts-base'

export function apply(ctx: Context) {
    const provider: TTSProvider = {
        async provideVoiceIds() {
            return ['voice1', 'voice2']
        },
        async say(input) {
            // 生成音频...
            return h.audio(buffer, 'audio/wav')
        },
        async isSupportVoiceId(voiceId) {
            return true
        }
    }

    // 注册 provider
    ctx.tts.registerVoiceProvider(provider)
}

export const inject = ['tts']
```

### 仅注册 Handler（不提供音色列表）

如果你的服务支持任意音色或者音色由其他插件提供：

```typescript
ctx.tts.registerHandler({
    async say(input) {
        return h.audio(buffer, 'audio/wav')
    },
    async isSupportVoiceId(voiceId) {
        return voiceId.startsWith('my-prefix-')
    }
})

// 或者简写
ctx.tts.registerHandler(async (input) => {
    return h.audio(buffer, 'audio/wav')
})
```

### 仅注册音色 ID

```typescript
// 注册单个音色
ctx.tts.registerVoiceId('my-voice')

// 注册多个音色
ctx.tts.registerVoiceIds(['voice1', 'voice2', 'voice3'])
```

### Vits 兼容模式

如果你需要兼容旧版 `vits` 服务（让依赖 `vits` 的插件也能使用你的 TTS 服务），使用 `VitsCompatible`：

```typescript
import { Context, h } from 'koishi'
import { VitsCompatible, TTSInput } from 'koishi-plugin-tts-base'

class MyVitsProvider extends VitsCompatible {
    constructor(ctx: Context) {
        super(ctx)
    }

    async provideVoiceIds(): Promise<string[]> {
        return ['vits-voice1', 'vits-voice2']
    }

    async say(input: TTSInput): Promise<h> {
        // 兼容旧版 speaker_id 参数
        const speakerId = input.speaker_id ?? input.voiceId
        // ...
        return h.audio(buffer, 'audio/wav')
    }
}

export function apply(ctx: Context) {
    ctx.plugin(MyVitsProvider)
}

export const inject = ['tts']
```

使用 `VitsCompatible` 后，你的服务会同时注册为 `ctx.vits` 和 `ctx.tts` 的 provider。

## API 参考

### TTSService

| 方法                                           | 说明                    |
| ---------------------------------------------- | ----------------------- |
| `say(input: TTSInput \| string)`               | 生成语音                |
| `registerVoiceId(id: string)`                  | 注册单个音色 ID         |
| `registerVoiceIds(ids: string[])`              | 注册多个音色 ID         |
| `registerHandler(handler: TTSHandler)`         | 注册语音处理器          |
| `registerVoiceProvider(provider: TTSProvider)` | 注册语音提供者          |
| `hasVoiceId(id: string)`                       | 检查音色是否存在        |
| `getVoiceIds()`                                | 获取所有已注册的音色 ID |

### TTSInput

```typescript
interface TTSInput {
    input: string | h // 要朗读的文本
    voiceId?: string // 音色 ID
    speaker_id?: string // 兼容旧版 vits 的参数
    session?: Session // 可选的会话对象
}
```

### TTSHandler

```typescript
interface TTSHandler {
    say(input: TTSInput): Promise<h>
    isSupportVoiceId?(voiceId: string): Promise<boolean>
}
```

### TTSProvider

```typescript
interface TTSProvider extends TTSHandler {
    provideVoiceIds(): Promise<string[]>
}
```
