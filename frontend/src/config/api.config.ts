/**
 * API Configuration
 * Automatically uses correct API URL based on environment
 */
import { environment } from '../environments/environment';

export const API_BASE_URL = environment.apiUrl;

export const API_ENDPOINTS = {
  // Admin endpoints
  createCategory: `${API_BASE_URL}/api/admin/categories`,
  getCategories: `${API_BASE_URL}/api/admin/categories`,
  uploadDocument: `${API_BASE_URL}/api/admin/upload-document`,
  getDocuments: `${API_BASE_URL}/api/admin/documents`,
  
  // User endpoints
  chat: `${API_BASE_URL}/api/chat`,
  health: `${API_BASE_URL}/api/health`,
} as const;