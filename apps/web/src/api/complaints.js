import client from './client'

export const getComplaints      = (params) => client.get('/complaints', { params })
export const getComplaintById   = (id)     => client.get(`/complaints/${id}`)
export const createComplaint    = (data)   => client.post('/complaints', data)
export const updateStatus       = (id, data) => client.patch(`/complaints/${id}/status`, data)
export const assignComplaint    = (id, data) => client.post(`/complaints/${id}/assign`, data)
export const getUpdates         = (id)     => client.get(`/complaints/${id}/updates`)
export const respondResolution  = (id, data) => client.post(`/complaints/${id}/resolution`, data)
export const getSummary         = ()       => client.get('/complaints/summary')
