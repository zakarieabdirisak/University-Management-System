import api from './api';

const authService = {
  login: async ({ username, password }) => {

    const { data } = await api.post('/User/login', {
      username: username,
      userpassword: password
    });

    return data;
  },

  logout: () => {
    localStorage.removeItem("ums-user");
  }
};

export default authService;