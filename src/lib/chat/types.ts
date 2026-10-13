export type ChatLocale = 'de' | 'en'
export type ChatMessage = { role: 'user' | 'assistant'; content: string }
export type ChatRequest = { locale: ChatLocale; page: string; messages: ChatMessage[] }
export type ChatSource = { id: string; title: string; url: string }
export type ChatDocument = ChatSource & { locale: ChatLocale; text: string }
export type ChatAnswer = { answer: string; sources: ChatSource[] }
export type ChatError = 'invalid' | 'blocked' | 'limited' | 'unavailable' | 'timeout'
