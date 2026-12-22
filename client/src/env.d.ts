/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de l'API NestJS, http://localhost:3001 par défaut. */
  readonly VITE_API_URL?: string
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
} 