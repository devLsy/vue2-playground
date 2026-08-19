import axios from '@/common/api/axios'

export function getProjects(params) {
  return axios.get('/projects', {
    params
  })
}

export function getProject(projectId) {
  return axios.get(`/projects/${projectId}`)
}

export function createProject(data) {
  return axios.post('/projects', data)
}

export function deleteProjects(ids) {
  return axios.delete('/projects', {
    data: ids
  })
}

export function updateProject(projectId, data) {
  return axios.put(`/projects/${projectId}`, data)
}