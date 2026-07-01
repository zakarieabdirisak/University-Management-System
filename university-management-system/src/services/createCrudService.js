import api from './api';

/**
 * Creates a standard CRUD service for a REST resource.
 * Assumes conventional ASP.NET Core Web API routes:
 *   GET    /resource
 *   GET    /resource/{id}
 *   POST   /resource
 *   PUT    /resource/{id}
 *   DELETE /resource/{id}
 */
export const createCrudService = (resourcePath) => ({
  getAll: async (params = {}) => {
    const { data } = await api.get(`/${resourcePath}`, { params });
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/${resourcePath}/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await api.post(`/${resourcePath}`, payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/${resourcePath}/${id}`, payload);
    return data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/${resourcePath}/${id}`);
    return data;
  },

  search: async (query) => {
    const { data } = await api.get(`/${resourcePath}/search`, { params: { q: query } });
    return data;
  },
});

export default createCrudService;
