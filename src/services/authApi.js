import { api } from './api'
import { endpoints } from './endpoints'

const dataOf = (response) => response.data.data

export const authApi = {
  login(payload) {
    return api.post(endpoints.auth.login, payload).then(dataOf)
  },
  logout() {
    return api.post(endpoints.auth.logout).then(dataOf)
  },
  refresh() {
    return api.post(endpoints.auth.refresh, {}).then(dataOf)
  },
  me() {
    return api.get(endpoints.auth.me).then(dataOf)
  },
}
