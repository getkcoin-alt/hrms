import httpClient from "../httpClient";
import { SUPER_ADMIN } from "../endpoints";

export const getBlogs = async (params = {}) => {
    return httpClient.get(SUPER_ADMIN.BLOGS, { params });
};

export const getBlogById = async (id) => {
    return httpClient.get(SUPER_ADMIN.BLOG_BY_ID(id));
};

export const createBlog = async (payload) => {
    return httpClient.post(SUPER_ADMIN.CREATE_BLOG, payload, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

export const updateBlog = async (id, payload) => {
    const isFormData =
        typeof FormData !== "undefined" && payload instanceof FormData;

    return httpClient.put(SUPER_ADMIN.UPDATE_BLOG(id), payload, {
        headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    });
};

export const deleteBlog = async (id) => {
    return httpClient.delete(SUPER_ADMIN.DELETE_BLOG(id));
};

export const getBlogCategories = async (params = {}) => {
    return httpClient.get(SUPER_ADMIN.BLOG_CATEGORIES, { params });
};

export const createBlogCategory = async (payload) => {
    const isFormData =
        typeof FormData !== "undefined" && payload instanceof FormData;

    return httpClient.post(SUPER_ADMIN.BLOG_CATEGORIES, payload, {
        headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    });
};

export const updateBlogCategory = async (id, payload) => {
    const isFormData =
        typeof FormData !== "undefined" && payload instanceof FormData;

    return httpClient.put(SUPER_ADMIN.BLOG_CATEGORY_BY_ID(id), payload, {
        headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    });
};

export const deleteBlogCategory = async (id) => {
    return httpClient.delete(SUPER_ADMIN.BLOG_CATEGORY_BY_ID(id));
};

// Status updates
export const updateBlogStatus = async (id, status) => {
    return httpClient.patch(`/superadmin/blog/id/${id}/status`, { status });
};

export const updateCategoryStatus = async (id, status) => {
    return httpClient.patch(`/superadmin/blogCategory/categories/${id}/status`, { status });
};

export const updatePromotionStatus = async (id, status) => {
    return httpClient.put(SUPER_ADMIN.UPDATE_PROMOTION(id), { status });
};

// Promotions
export const getPromotions = async () => {
    return httpClient.get(SUPER_ADMIN.PROMOTIONS);
};

export const createPromotion = async (payload) => {
    return httpClient.post(SUPER_ADMIN.CREATE_PROMOTION, payload, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

export const updatePromotion = async (id, payload) => {
    const isFormData = typeof FormData !== "undefined" && payload instanceof FormData;
    return httpClient.put(SUPER_ADMIN.UPDATE_PROMOTION(id), payload, {
        headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    });
};

export const deletePromotion = async (id) => {
    return httpClient.delete(SUPER_ADMIN.DELETE_PROMOTION(id));
};
