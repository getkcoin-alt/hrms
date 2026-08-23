// src/api/documentService.js
import httpClient from "../httpClient";
import { USER } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const userDocumentService = {
  /**
   * Get all departments
   */
  async getAllDocuments(params = {}, config = {}) {
    try {
      const response = await paginatedGet(USER.DOCUMENTS, params, config);
      return response;
    } catch (error) {
      console.error("Failed to fetch departments:", error);
      return { success: false, data: [] };
    }
  },

  /**
   * Get document details by id
   */
  async getDocumentById(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.get(USER.DOCUMENT_VIEW(documentId), {
        showLoader: false,
        showErrorToast: false,
        noRetry: true,
      });
      return response;
    } catch (error) {
      console.error("Failed to fetch document by id:", error);
      throw error;
    }
  },

  /**
   * View document
   */
  async viewDocument(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.get(USER.DOCUMENT_VIEW(documentId), {
        // responseType: 'blob', // important for file download/preview
      });
      return response; // blob
    } catch (error) {
      console.error("Failed to view document:", error);
      throw error;
    }
  },

  /**
   * View document as blob (for PDF preview/download)
   */
  async viewDocumentBlob(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.get(USER.DOCUMENT_VIEW(documentId), {
        responseType: "blob",
        showLoader: false,
        showErrorToast: false,
        noRetry: true,
      });
      return response;
    } catch (error) {
      console.error("Failed to view document blob:", error);
      throw error;
    }
  },

  /**
   * Update document
   */
  async updateDocument(documentId, formData) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.put(
        USER.DOCUMENT_UPDATE(documentId),
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return response;
    } catch (error) {
      console.error("Failed to update document:", error);
      throw error;
    }
  },

  /**
   * Upload document
   */
  async uploadDocument(formData) {
    try {
      const response = await httpClient.post(USER.ADD_DOCUMENT, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response;
    } catch (error) {
      console.error("Failed to upload document:", error);
      throw error;
    }
  },

  /**
   * Delete document
   */
  async deleteDocument(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.delete(USER.DOCUMENT_DELETE(documentId));
      return response;
    } catch (error) {
      console.error("Failed to delete document:", error);
      throw error;
    }
  },

};

export default userDocumentService;
