/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PORT: string
  readonly VITE_DEEPSEEK_API_KEY: string
  readonly VITE_DEEPSEEK_API_URL: string
  readonly VITE_DEEPSEEK_MODEL: string
  readonly VITE_DEEPSEEK_TEMPERATURE: string
  readonly VITE_DEEPSEEK_MAX_TOKENS: string
  readonly VITE_APP_ENV: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}