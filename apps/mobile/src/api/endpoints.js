import client from './client'

export const register = (data) => client.post('/auth/register', data)
export const login    = (data) => client.post('/auth/login', data)
export const getMe    = ()     => client.get('/auth/me')

export const getCategories  = () => client.get('/categories')
export const getDepartments = () => client.get('/departments')

export const getComplaints     = (params) => client.get('/complaints', { params })
export const getComplaintById  = (id)     => client.get(`/complaints/${id}`)
export const createComplaint   = (data)   => client.post('/complaints', data)
export const getUpdates        = (id)     => client.get(`/complaints/${id}/updates`)
export const respondResolution = (id, data) => client.post(`/complaints/${id}/resolution`, data)

// Status update (Worker: In Progress / Resolved; Staff: Under Review / Rejected)
export const updateComplaintStatus = (id, data) => client.patch(`/complaints/${id}/status`, data)

// Worker assignment (Staff / Admin)
export const assignComplaint = (id, data) => client.post(`/complaints/${id}/assign`, data)

// Department / Admin summary metrics
export const getComplaintSummary = () => client.get('/complaints/summary')

// Users list (e.g. field workers for assignment)
export const getUsers = (params) => client.get('/users', { params })
