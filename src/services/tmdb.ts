import axios from 'axios'

const tmdbApi = axios.create({
  baseURL: '/api',
})

export default tmdbApi
