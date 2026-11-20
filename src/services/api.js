import axios from 'axios'
import { env } from '../config/env'
import { attachInterceptors } from './interceptors'

/*
  Shared API client. Auth cookies are sent with credentials.
  Bearer tokens are optional; the interceptor attaches one only if present.
*/
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

attachInterceptors(api)
