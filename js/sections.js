/**
 * Section Manager for CrossFormat
 * Handles creation, editing, and management of presentation sections
 */

class SectionManager {
    constructor() {
        this.sections = [];
        this.currentSectionId = null;
        this.listeners = {
            sectionAdded: [],
            sectionUpdated: [],
            sectionDeleted: [],
            sectionSelected: []
        };
    }

    /**
     * Add event listener
     */
    on(event, callback) {
        if (this.listeners[event]) {
            this.listeners[event].push(callback);
        }
    }

    /**
     * Emit event to listeners
     */
    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }

    /**
     * Add a new section
     * @param {Object} sectionData - Section data
     * @returns {Object} Created section
     */
    addSection(sectionData) {
        const section = {
            id: this.generateId(),
            title: sectionData.title || 'Untitled Section',
            description: sectionData.description || '',
            tags: sectionData.tags || [],
            order: this.sections.length,
            heading: sectionData.heading || sectionData.title || 'Untitled Section',
            content: sectionData.content || []
        };

        this.sections.push(section);
        this.emit('sectionAdded', section);
        
        console.log('Section added:', section.title);
        return section;
    }

    /**
     * Update a section
     * @param {string} id - Section ID
     * @param {Object} updates - Updates to apply
     * @returns {Object} Updated section
     */
    updateSection(id, updates) {
        const index = this.sections.findIndex(s => s.id === id);
        if (index === -1) {
            throw new Error('Section not found');
        }

        this.sections[index] = {
            ...this.sections[index],
            ...updates,
            id: this.sections[index].id, // Prevent ID change
            order: this.sections[index].order // Prevent order change here
        };

        this.emit('sectionUpdated', this.sections[index]);
        console.log('Section updated:', id);
        return this.sections[index];
    }

    /**
     * Delete a section
     * @param {string} id - Section ID
     */
    deleteSection(id) {
        const index = this.sections.findIndex(s => s.id === id);
        if (index === -1) {
            throw new Error('Section not found');
        }

        const deleted = this.sections.splice(index, 1)[0];
        
        // Reorder remaining sections
        this.sections.forEach((section, idx) => {
            section.order = idx;
        });

        if (this.currentSectionId === id) {
            this.currentSectionId = this.sections.length > 0 ? this.sections[0].id : null;
        }

        this.emit('sectionDeleted', deleted);
        console.log('Section deleted:', id);
    }

    /**
     * Get a section by ID
     * @param {string} id - Section ID
     * @returns {Object} Section
     */
    getSection(id) {
        return this.sections.find(s => s.id === id);
    }

    /**
     * Get current section
     * @returns {Object} Current section or null
     */
    getCurrentSection() {
        if (!this.currentSectionId) {
            return null;
        }
        return this.getSection(this.currentSectionId);
    }

    /**
     * Select a section
     * @param {string} id - Section ID
     */
    selectSection(id) {
        if (!this.getSection(id)) {
            throw new Error('Section not found');
        }

        this.currentSectionId = id;
        this.emit('sectionSelected', this.getSection(id));
        console.log('Section selected:', id);
    }

    /**
     * Get all sections
     * @returns {Array} All sections sorted by order
     */
    getAllSections() {
        return [...this.sections].sort((a, b) => a.order - b.order);
    }

    /**
     * Update section content
     * @param {string} id - Section ID
     * @param {Array} content - Content blocks
     */
    updateSectionContent(id, content) {
        const section = this.getSection(id);
        if (!section) {
            throw new Error('Section not found');
        }

        section.content = content;
        this.emit('sectionUpdated', section);
    }

    /**
     * Reorder sections
     * @param {string} id - Section ID to move
     * @param {number} newOrder - New order position
     */
    reorderSection(id, newOrder) {
        const section = this.getSection(id);
        if (!section) {
            throw new Error('Section not found');
        }

        const oldOrder = section.order;
        
        // Remove from old position
        this.sections.splice(oldOrder, 1);
        
        // Insert at new position
        this.sections.splice(newOrder, 0, section);
        
        // Update all order indices
        this.sections.forEach((s, idx) => {
            s.order = idx;
        });

        this.emit('sectionUpdated', section);
        console.log(`Section ${id} moved from ${oldOrder} to ${newOrder}`);
    }

    /**
     * Load sections from data
     * @param {Array} sections - Array of section objects
     */
    loadSections(sections) {
        this.sections = sections || [];
        
        // Ensure all sections have required fields
        this.sections = this.sections.map((section, idx) => ({
            id: section.id || this.generateId(),
            title: section.title || 'Untitled Section',
            description: section.description || '',
            tags: section.tags || [],
            order: section.order !== undefined ? section.order : idx,
            heading: section.heading || section.title || 'Untitled Section',
            content: section.content || []
        }));

        // Set current section to first one if available
        if (this.sections.length > 0 && !this.currentSectionId) {
            this.currentSectionId = this.sections[0].id;
        }

        console.log(`Loaded ${this.sections.length} sections`);
    }

    /**
     * Clear all sections
     */
    clear() {
        this.sections = [];
        this.currentSectionId = null;
        console.log('Sections cleared');
    }

    /**
     * Generate a unique section ID
     * @returns {string} Section ID
     */
    generateId() {
        return 'section_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Export section as JSON
     * @param {string} id - Section ID
     * @returns {Object} Section export data
     */
    exportSection(id) {
        const section = this.getSection(id);
        if (!section) {
            throw new Error('Section not found');
        }

        return {
            fileVersion: '1.0',
            fileType: 'crossformat-section',
            exported: new Date().toISOString(),
            section: {
                title: section.title,
                description: section.description,
                tags: section.tags,
                heading: section.heading,
                content: section.content,
                metadata: {
                    created: new Date().toISOString()
                }
            }
        };
    }

    /**
     * Import section from export data
     * @param {Object} exportData - Exported section data
     * @returns {Object} Imported section
     */
    importSection(exportData) {
        if (exportData.fileType !== 'crossformat-section') {
            throw new Error('Invalid section file format');
        }

        const sectionData = exportData.section;
        return this.addSection({
            title: sectionData.title,
            description: sectionData.description,
            tags: sectionData.tags,
            heading: sectionData.heading,
            content: sectionData.content
        });
    }
}

export default new SectionManager();
