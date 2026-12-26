import { BASE_URL, API_ROUTES } from './api_routes';

const TOKEN_STORAGE_KEY = 'di_admin_token';

/**
 * Retrieve stored auth token from localStorage.
 */
export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

/**
 * Persist auth token locally so all subsequent API calls include it.
 */
export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Remove stored auth token on logout or expiration.
 */
export function clearAuthToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Resolve backend-uploaded relative image URLs (e.g., /uploads/category/...) against BASE_URL.
 */
export function resolveAssetUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads')) {
    return `${BASE_URL}${trimmed}`;
  }
  if (trimmed.startsWith('uploads/')) {
    return `${BASE_URL}/${trimmed}`;
  }
  return trimmed;
}

/**
 * Core HTTP request wrapper used across all admin panel pages.
 * Automatically prepends BASE_URL and attaches Bearer token from localStorage.
 */
async function request(endpoint, options = {}) {
  const {
    method = 'POST',
    body,
    headers = {},
    skipAuth = false,
  } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const token = getAuthToken();

  const finalHeaders = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else {
    const text = await response.text();
    payload = text ? { message: text } : {};
  }

  if (!response.ok || payload?.success === false) {
    if (response.status === 401 && !skipAuth) {
      clearAuthToken();
    }
    const err = new Error(payload?.message || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.data = payload;
    throw err;
  }

  return payload;
}

export const apiService = {
  request,

  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),

  post: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'POST', body }),

  put: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PUT', body }),

  patch: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PATCH', body }),

  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),

  /**
   * POST {{baseUrl}}/api/auth/login
   */
  login: async ({ email, password }) => {
    const result = await request(API_ROUTES.AUTH.LOGIN, {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    });

    const token = result?.data?.token;
    if (!token) {
      throw new Error('Login succeeded but no token was returned by server.');
    }

    setAuthToken(token);
    return result;
  },

  /**
   * POST {{baseUrl}}/api/auth/me
   */
  getProfile: () => request(API_ROUTES.AUTH.ME, { method: 'POST' }),

  /**
   * POST {{baseUrl}}/api/auth/update-profile
   */
  updateProfile: (profileData) =>
    request(API_ROUTES.AUTH.UPDATE_PROFILE, {
      method: 'POST',
      body: profileData,
    }),

  /**
   * POST {{baseUrl}}/api/categories/get-all
   */
  getCategories: ({ status = '', search = '' } = {}) =>
    request(API_ROUTES.CATEGORIES.GET_ALL, {
      method: 'POST',
      body: { status, search },
    }),

  /**
   * POST {{baseUrl}}/api/categories/add (FormData)
   */
  addCategory: (formData) =>
    request(API_ROUTES.CATEGORIES.ADD, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/categories/update (FormData with id)
   */
  updateCategory: (formData) =>
    request(API_ROUTES.CATEGORIES.UPDATE, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/categories/delete ({ id })
   */
  deleteCategory: (id) =>
    request(API_ROUTES.CATEGORIES.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/products/get-all
   */
  getProducts: ({ status = '', categoryid = '', search = '' } = {}) =>
    request(API_ROUTES.PRODUCTS.GET_ALL, {
      method: 'POST',
      body: {
        status,
        categoryid: categoryid === '' || categoryid === null ? '' : Number(categoryid) || categoryid,
        search,
      },
    }),

  /**
   * POST {{baseUrl}}/api/products/get-all (search-only payload)
   */
  searchProducts: (search) =>
    request(API_ROUTES.PRODUCTS.GET_ALL, {
      method: 'POST',
      body: { search },
    }),

  /**
   * POST {{baseUrl}}/api/products/add (FormData)
   */
  addProduct: (formData) =>
    request(API_ROUTES.PRODUCTS.ADD, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/products/update (FormData with id)
   */
  updateProduct: (formData) =>
    request(API_ROUTES.PRODUCTS.UPDATE, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/products/delete ({ id })
   */
  deleteProduct: (id) =>
    request(API_ROUTES.PRODUCTS.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/products/details ({ id })
   */
  getProductDetails: (id) =>
    request(API_ROUTES.PRODUCTS.DETAILS, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/blogs/get-all
   */
  getBlogs: ({ status = '', page = 1, limit = 20, search = '' } = {}) =>
    request(API_ROUTES.BLOGS.GET_ALL, {
      method: 'POST',
      body: { status, page, limit, search },
    }),

  /**
   * POST {{baseUrl}}/api/blogs/add (FormData)
   */
  addBlog: (formData) =>
    request(API_ROUTES.BLOGS.ADD, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/blogs/update (FormData with id)
   */
  updateBlog: (formData) =>
    request(API_ROUTES.BLOGS.UPDATE, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/blogs/delete ({ id })
   */
  deleteBlog: (id) =>
    request(API_ROUTES.BLOGS.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/blogs/details ({ id })
   */
  getBlogDetails: (id) =>
    request(API_ROUTES.BLOGS.DETAILS, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/applications/get-all
   */
  getApplications: ({ status = '', search = '' } = {}) =>
    request(API_ROUTES.APPLICATIONS.GET_ALL, {
      method: 'POST',
      body: { status, search },
    }),

  /**
   * POST {{baseUrl}}/api/applications/add
   */
  addApplication: (data) =>
    request(API_ROUTES.APPLICATIONS.ADD, {
      method: 'POST',
      body: data,
    }),

  /**
   * POST {{baseUrl}}/api/applications/update
   */
  updateApplication: (data) =>
    request(API_ROUTES.APPLICATIONS.UPDATE, {
      method: 'POST',
      body: data,
    }),

  /**
   * POST {{baseUrl}}/api/applications/delete ({ id })
   */
  deleteApplication: (id) =>
    request(API_ROUTES.APPLICATIONS.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/application-products/get-all
   */
  getApplicationProducts: ({ applicationid = '' } = {}) =>
    request(API_ROUTES.APPLICATION_PRODUCTS.GET_ALL, {
      method: 'POST',
      body: {
        applicationid:
          applicationid === '' || applicationid === null
            ? ''
            : Number(applicationid) || applicationid,
      },
    }),

  /**
   * POST {{baseUrl}}/api/application-products/assign
   */
  assignApplicationProducts: ({ applicationid, products }) =>
    request(API_ROUTES.APPLICATION_PRODUCTS.ASSIGN, {
      method: 'POST',
      body: {
        applicationid: Number(applicationid) || applicationid,
        products,
      },
    }),

  /**
   * POST {{baseUrl}}/api/application-products/update
   */
  updateApplicationProduct: ({ id, applicationid, productid, productname }) =>
    request(API_ROUTES.APPLICATION_PRODUCTS.UPDATE, {
      method: 'POST',
      body: {
        id,
        applicationid: Number(applicationid) || applicationid,
        productid: Number(productid) || productid,
        productname,
      },
    }),

  /**
   * POST {{baseUrl}}/api/application-products/delete ({ id })
   */
  deleteApplicationProduct: (id) =>
    request(API_ROUTES.APPLICATION_PRODUCTS.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/galleries/get-all
   */
  getGalleries: ({ page = 1, limit = 20, search = '' } = {}) =>
    request(API_ROUTES.GALLERY.GET_ALL, {
      method: 'POST',
      body: { page, limit, search },
    }),

  /**
   * POST {{baseUrl}}/api/galleries/add (FormData: image, title, shortdescription)
   */
  addGallery: (formData) =>
    request(API_ROUTES.GALLERY.ADD, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/galleries/edit (FormData: id, title, shortdescription, image?)
   */
  editGallery: (formData) =>
    request(API_ROUTES.GALLERY.EDIT, {
      method: 'POST',
      body: formData,
    }),

  /**
   * POST {{baseUrl}}/api/contact-us/get-all
   */
  getContacts: ({ page = 1, limit = 20, search = '' } = {}) =>
    request(API_ROUTES.ENQUIRIES.GET_ALL, {
      method: 'POST',
      body: { page, limit, search },
    }),

  /**
   * POST {{baseUrl}}/api/contact-us/delete ({ id })
   */
  deleteContact: (id) =>
    request(API_ROUTES.ENQUIRIES.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/video-testimonials/get-all
   */
  getVideoTestimonials: ({ page = 1, limit = 20, search = '' } = {}) =>
    request(API_ROUTES.VIDEOS.GET_ALL, {
      method: 'POST',
      body: { page, limit, search },
    }),

  /**
   * POST {{baseUrl}}/api/video-testimonials/add
   */
  addVideoTestimonial: ({ videourl, videoname }) =>
    request(API_ROUTES.VIDEOS.ADD, {
      method: 'POST',
      body: { videourl, videoname },
    }),

  /**
   * POST {{baseUrl}}/api/video-testimonials/update
   */
  updateVideoTestimonial: ({ id, videourl, videoname }) =>
    request(API_ROUTES.VIDEOS.UPDATE, {
      method: 'POST',
      body: { id, videourl, videoname },
    }),

  /**
   * POST {{baseUrl}}/api/video-testimonials/delete ({ id })
   */
  deleteVideoTestimonial: (id) =>
    request(API_ROUTES.VIDEOS.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/quotes/get-all
   */
  getQuotes: ({ page = 1, limit = 20, search = '', fromdate = '', todate = '' } = {}) =>
    request(API_ROUTES.QUOTES.GET_ALL, {
      method: 'POST',
      body: { page, limit, search, fromdate, todate },
    }),

  /**
   * POST {{baseUrl}}/api/quotes/delete ({ id })
   */
  deleteQuote: (id) =>
    request(API_ROUTES.QUOTES.DELETE, {
      method: 'POST',
      body: { id },
    }),

  /**
   * POST {{baseUrl}}/api/dashboard/counts
   */
  getDashboardCounts: () => request(API_ROUTES.DASHBOARD.COUNTS, { method: 'POST' }),

  /**
   * POST {{baseUrl}}/api/dashboard/monthly-quotes
   */
  getDashboardMonthlyQuotes: (year) =>
    request(API_ROUTES.DASHBOARD.MONTHLY_QUOTES, {
      method: 'POST',
      body: { year: Number(year) },
    }),
};

export default apiService;
