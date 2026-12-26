// Global API Base URL and Route Definitions for Design Irrigation Admin Panel

export const BASE_URL = "https://design-irrigation.up.railway.app";

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/api/auth/login',
    ME: '/api/auth/me',
    UPDATE_PROFILE: '/api/auth/update-profile',
    LOGOUT: '/api/auth/logout',
  },
  DASHBOARD: {
    COUNTS: '/api/dashboard/counts',
    MONTHLY_QUOTES: '/api/dashboard/monthly-quotes',
  },
  CATEGORIES: {
    GET_ALL: '/api/categories/get-all',
    ADD: '/api/categories/add',
    UPDATE: '/api/categories/update',
    DELETE: '/api/categories/delete',
  },
  PRODUCTS: {
    GET_ALL: '/api/products/get-all',
    ADD: '/api/products/add',
    UPDATE: '/api/products/update',
    DELETE: '/api/products/delete',
    DETAILS: '/api/products/details',
  },
  BLOGS: {
    GET_ALL: '/api/blogs/get-all',
    ADD: '/api/blogs/add',
    UPDATE: '/api/blogs/update',
    DELETE: '/api/blogs/delete',
    DETAILS: '/api/blogs/details',
  },
  APPLICATIONS: {
    GET_ALL: '/api/applications/get-all',
    ADD: '/api/applications/add',
    UPDATE: '/api/applications/update',
    DELETE: '/api/applications/delete',
  },
  APPLICATION_PRODUCTS: {
    GET_ALL: '/api/application-products/get-all',
    ASSIGN: '/api/application-products/assign',
    UPDATE: '/api/application-products/update',
    DELETE: '/api/application-products/delete',
  },
  GALLERY: {
    GET_ALL: '/api/galleries/get-all',
    ADD: '/api/galleries/add',
    EDIT: '/api/galleries/edit',
  },
  VIDEOS: {
    GET_ALL: '/api/video-testimonials/get-all',
    ADD: '/api/video-testimonials/add',
    UPDATE: '/api/video-testimonials/update',
    DELETE: '/api/video-testimonials/delete',
  },
  QUOTES: {
    GET_ALL: '/api/quotes/get-all',
    DELETE: '/api/quotes/delete',
  },
  ENQUIRIES: {
    GET_ALL: '/api/contact-us/get-all',
    DELETE: '/api/contact-us/delete',
  },
  SETTINGS: {
    GET: '/api/settings',
    UPDATE: '/api/settings',
  },
};
