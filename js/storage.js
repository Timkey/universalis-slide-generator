/**
 * IndexedDB Storage Manager for CrossFormat
 * Handles saving and loading documents with section-based structure
 */

const DB_NAME = 'CrossFormatDB';
const DB_VERSION = 1;
const STORE_NAME = 'documents';

class Storage {
    constructor() {
        this.db = null;
    }

    /**
     * Initialize the database
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => {
                reject(new Error('Failed to open database'));
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Database initialized successfully');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create object store if it doesn't exist
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    objectStore.createIndex('name', 'name', { unique: false });
                    objectStore.createIndex('modified', 'modified', { unique: false });
                    console.log('Object store created');
                }
            };
        });
    }

    /**
     * Save a document
     * @param {Object} document - Document to save
     * @returns {Promise<string>} Document ID
     */
    async saveDocument(document) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        // Ensure document has required fields
        const doc = {
            id: document.id || this.generateId(),
            name: document.name || 'Untitled Presentation',
            created: document.created || new Date().toISOString(),
            modified: new Date().toISOString(),
            sections: document.sections || [],
            defaultTemplate: document.defaultTemplate || 'title-content',
            slideTemplates: document.slideTemplates || {},
            settings: document.settings || {
                aspectRatio: '16:9',
                duplicateHeadings: true,
                continuationFormat: '(continued)',
                showContinuationMarkers: true
            }
        };

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const objectStore = transaction.objectStore(STORE_NAME);
            const request = objectStore.put(doc);

            request.onsuccess = () => {
                console.log('Document saved:', doc.id);
                resolve(doc.id);
            };

            request.onerror = () => {
                reject(new Error('Failed to save document'));
            };
        });
    }

    /**
     * Load a document by ID
     * @param {string} id - Document ID
     * @returns {Promise<Object>} Document
     */
    async loadDocument(id) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const objectStore = transaction.objectStore(STORE_NAME);
            const request = objectStore.get(id);

            request.onsuccess = (event) => {
                const doc = event.target.result;
                if (doc) {
                    console.log('Document loaded:', id);
                    resolve(doc);
                } else {
                    reject(new Error('Document not found'));
                }
            };

            request.onerror = () => {
                reject(new Error('Failed to load document'));
            };
        });
    }

    /**
     * Get all documents
     * @returns {Promise<Array>} List of documents
     */
    async getAllDocuments() {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const objectStore = transaction.objectStore(STORE_NAME);
            const request = objectStore.getAll();

            request.onsuccess = (event) => {
                const docs = event.target.result || [];
                console.log(`Loaded ${docs.length} documents`);
                resolve(docs);
            };

            request.onerror = () => {
                reject(new Error('Failed to load documents'));
            };
        });
    }

    /**
     * Delete a document
     * @param {string} id - Document ID
     * @returns {Promise<void>}
     */
    async deleteDocument(id) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const objectStore = transaction.objectStore(STORE_NAME);
            const request = objectStore.delete(id);

            request.onsuccess = () => {
                console.log('Document deleted:', id);
                resolve();
            };

            request.onerror = () => {
                reject(new Error('Failed to delete document'));
            };
        });
    }

    /**
     * Generate a unique ID
     * @returns {string} UUID
     */
    generateId() {
        return 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}

export default new Storage();
