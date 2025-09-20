const AUTH = {
  register: '/register',
  login: '/login',
  refresh: '/refresh',
  logout: '/logout',
};

const BOOKINGS = {
  create: '/create',
  cancel: '/:id/cancel',
};

const EVENTS = {
  create: '/create',
  list: '/list',
};

export { AUTH, BOOKINGS, EVENTS };
