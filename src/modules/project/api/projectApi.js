import axios from '@/common/api/axios'

export function getProjects(params) {
  return axios.get('/projects', {
    params
  })
}

export function createProject(data) {
  return axios.post('/projects', data)
}

export function deleteProjects(ids) {
  return axios.delete('/projects', {
    data: ids
  })
}