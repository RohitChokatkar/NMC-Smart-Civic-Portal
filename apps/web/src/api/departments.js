import client from './client'

export const getDepartments     = () => client.get('/departments')
export const getDepartmentById  = (id) => client.get(`/departments/${id}`)
export const createDepartment   = (data) => client.post('/departments', data)
export const updateDepartment   = (id, data) => client.patch(`/departments/${id}`, data)
export const deleteDepartment   = (id) => client.delete(`/departments/${id}`)
