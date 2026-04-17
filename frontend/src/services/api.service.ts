import { API_ENDPOINTS } from '../config/api.config';

/**
 * Admin API Service
 */
export class AdminApiService {
  /**
   * Create a new category
   */
  static async createCategory(name: string, description?: string) {
    const response = await fetch(API_ENDPOINTS.createCategory, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create category');
    }
    
    return response.json();
  }

  /**
   * Get all categories
   */
  static async getCategories() {
    const response = await fetch(API_ENDPOINTS.getCategories);
    
    if (!response.ok) {
      throw new Error('Failed to fetch categories');
    }
    
    return response.json();
  }

  /**
   * Upload document to category
   */
  static async uploadDocument(categoryId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('categoryId', categoryId);

    const response = await fetch(API_ENDPOINTS.uploadDocument, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to upload document');
    }
    
    return response.json();
  }

  /**
   * Get all documents
   */
  static async getDocuments() {
    const response = await fetch(API_ENDPOINTS.getDocuments);
    
    if (!response.ok) {
      throw new Error('Failed to fetch documents');
    }
    
    return response.json();
  }
}

/**
 * User API Service
 */
export class UserApiService {
  /**
   * Send chat question
   */
  static async sendMessage(question: string) {
    const response = await fetch(API_ENDPOINTS.chat, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get response');
    }
    
    return response.json();
  }

  /**
   * Check API health
   */
  static async checkHealth() {
    const response = await fetch(API_ENDPOINTS.health);
    
    if (!response.ok) {
      throw new Error('API health check failed');
    }
    
    return response.json();
  }
}