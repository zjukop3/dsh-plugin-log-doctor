import { mount } from '../shared/host.js'
export const name = 'dsh-plugin-log-doctor'
export const inject = ['webServer']
export function apply(ctx) {
  mount(ctx, new URL('./', import.meta.url), '/dsh-plugin-log-doctor')
}
