import { demoStorageEnabled } from '@/lib/demo-storage'
export async function getRequestStorage() {
  if (!demoStorageEnabled()) {
    throw new Error('Request storage is not configured')
  }
  const { getPayload } = await import('payload')
  const { default: config } = await import('@payload-config')
  return getPayload({
    config,
    onInit(payload) {
      // pg already discards disconnected idle clients. Handle the pool event
      // once per Payload instance, outside the lifetime of any one request.
      payload.db.pool.on('error', (error) => {
        const code = 'code' in error ? error.code : undefined
        payload.logger.warn({ code }, 'Idle PostgreSQL connection lost')
      })
    },
  })
}
