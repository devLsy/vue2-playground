import axios from '@/common/api/axios'

export function getProjects(params) {
  return axios.get('/projects', {
    params
  })
}