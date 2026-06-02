/**
 * CrossFormat Main Application
 * Coordinates all modules and handles UI interactions
 */

import storage from './storage.js';
import sectionManager from './sections.js';
import editorManager from './editor.js';

class CrossFormatApp {
    constructor() {
        this.currentDocumentId = null;
        this.currentDocumentName = 'Untitled Presentation';
        this.autoSaveInterval = null;
    }

    /**
     * Initialize the application
     */
    async init() {
        console.log('Initializing CrossFormat...');

        try {
            // Initialize storage
            await storage.init();

            // Initialize editor
            editorManager.init('editor-container');

            // Setup UI event listeners
            this.setupEventListeners();

            // Setup section listeners
            this.setupSectionListeners();

            // Setup auto-save
            this.setupAutoSave();

            // Create initial section if none exist
            if (sectionManager.getAllSections().length === 0) {
                this.createInitialSection();
            }

            console.log('CrossFormat initialized successfully');
        } catch (error) {
            console.error('Initialization error:', error);
            alert('Failed to initialize application: ' + error.message);
        }
    }

    /**
     * Create initial section
     */
    createInitialSection() {
        const section = sectionManager.addSection({
            title: 'Introduction',
            description: 'Getting started section',
            heading: 'Introduction'
        });
        sectionManager.selectSection(section.id);
        this.renderSections();
    }

    /**
     * Setup UI event listeners
     */
    setupEventListeners() {
        // Header buttons
        document.getElementById('save-btn').addEventListener('click', () => this.saveDocument());
        document.getElementById('load-btn').addEventListener('click', () => this.showLoadDialog());

        // Section management
        document.getElementById('add-section-btn').addEventListener('click', () => this.showSectionModal());
        document.getElementById('edit-section-btn').addEventListener('click', () => this.showSectionModal(true));

        // Section modal
        document.querySelector('.modal-close').addEventListener('click', () => this.hideModal());
        document.getElementById('modal-cancel').addEventListener('click', () => this.hideModal());
        document.getElementById('modal-save').addEventListener('click', () => this.saveSectionFromModal());

        // Format buttons
        document.querySelectorAll('.format-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.target.dataset.format;
                editorManager.applyFormat(format);
                this.updateFormatButtons(format);
            });
        });

        // Font size selector
        document.getElementById('font-size-selector').addEventListener('change', (e) => {
            const size = parseInt(e.target.value);
            editorManager.setFontSize(size);
        });

        // Color picker
        document.getElementById('text-color-picker').addEventListener('change', (e) => {
            editorManager.setColor(e.target.value);
        });

        // Document name input
        document.getElementById('doc-name').addEventListener('change', (e) => {
            this.currentDocumentName = e.target.value || 'Untitled Presentation';
        });

        // Editor changes
        editorManager.onChange(() => {
            this.onEditorChange();
        });

        console.log('Event listeners setup complete');
    }

    /**
     * Setup section event listeners
     */
    setupSectionListeners() {
        sectionManager.on('sectionAdded', () => {
            this.renderSections();
        });

        sectionManager.on('sectionUpdated', () => {
            this.renderSections();
        });

        sectionManager.on('sectionDeleted', () => {
            this.renderSections();
        });

        sectionManager.on('sectionSelected', (section) => {
            this.onSectionSelected(section);
        });
    }

    /**
     * Setup auto-save
     */
    setupAutoSave() {
        // Auto-save every 30 seconds
        this.autoSaveInterval = setInterval(() => {
            if (this.currentDocumentId) {
                this.saveDocument(true);
            }
        }, 30000);
    }

    /**
     * Handle editor changes
     */
    onEditorChange() {
        const currentSection = sectionManager.getCurrentSection();
        if (currentSection) {
            const content = editorManager.getContent();
            sectionManager.updateSectionContent(currentSection.id, content);
        }
        this.updateSlidePreview();
    }

    /**
     * Handle section selection
     */
    onSectionSelected(section) {
        // Save current section content before switching
        const previousSection = sectionManager.getCurrentSection();
        if (previousSection && previousSection.id !== section.id) {
            const content = editorManager.getContent();
            sectionManager.updateSectionContent(previousSection.id, content);
        }

        // Load new section content
        editorManager.setContent(section.content || '');
        
        // Update UI
        document.getElementById('current-section-title').textContent = section.title;
        document.getElementById('edit-section-btn').style.display = 'inline-block';
        
        this.renderSections();
        this.updateSlidePreview();
        editorManager.focus();
    }

    /**
     * Update format buttons active state
     */
    updateFormatButtons(format) {
        document.querySelectorAll('.format-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-format="${format}"]`)?.classList.add('active');
    }

    /**
     * Render sections list
     */
    renderSections() {
        const sectionList = document.getElementById('section-list');
        const sections = sectionManager.getAllSections();

        if (sections.length === 0) {
            sectionList.innerHTML = '<p style="padding: 1rem; color: var(--text-muted); text-align: center;">No sections yet</p>';
            return;
        }

        sectionList.innerHTML = sections.map(section => `
            <div class="section-item ${section.id === sectionManager.currentSectionId ? 'active' : ''}" 
                 data-section-id="${section.id}">
                <div class="section-item-header">
                    <span class="section-item-title">${this.escapeHtml(section.title)}</span>
                    <div class="section-item-actions">
                        <button onclick="window.app.deleteSection('${section.id}')" title="Delete">×</button>
                    </div>
                </div>
                ${section.description ? `<div class="section-item-description">${this.escapeHtml(section.description)}</div>` : ''}
                ${section.tags && section.tags.length > 0 ? `
                    <div class="section-item-tags">
                        ${section.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `).join('');

        // Add click listeners to section items
        document.querySelectorAll('.section-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.section-item-actions')) {
                    const sectionId = item.dataset.sectionId;
                    sectionManager.selectSection(sectionId);
                }
            });
        });
    }

    /**
     * Show section modal
     * @param {boolean} isEdit - Whether editing existing section
     */
    showSectionModal(isEdit = false) {
        const modal = document.getElementById('section-modal');
        const title = document.getElementById('modal-title');

        if (isEdit) {
            const section = sectionManager.getCurrentSection();
            if (!section) return;

            title.textContent = 'Edit Section';
            document.getElementById('section-title').value = section.title;
            document.getElementById('section-heading').value = section.heading;
            document.getElementById('section-description').value = section.description || '';
            document.getElementById('section-tags').value = section.tags ? section.tags.join(', ') : '';
        } else {
            title.textContent = 'Add Section';
            document.getElementById('section-title').value = '';
            document.getElementById('section-heading').value = '';
            document.getElementById('section-description').value = '';
            document.getElementById('section-tags').value = '';
        }

        modal.style.display = 'flex';
    }

    /**
     * Hide modal
     */
    hideModal() {
        document.getElementById('section-modal').style.display = 'none';
    }

    /**
     * Save section from modal
     */
    saveSectionFromModal() {
        const title = document.getElementById('section-title').value.trim();
        if (!title) {
            alert('Section title is required');
            return;
        }

        const sectionData = {
            title: title,
            heading: document.getElementById('section-heading').value.trim() || title,
            description: document.getElementById('section-description').value.trim(),
            tags: document.getElementById('section-tags').value
                .split(',')
                .map(t => t.trim())
                .filter(t => t)
        };

        const modalTitle = document.getElementById('modal-title').textContent;
        if (modalTitle === 'Edit Section') {
            const currentSection = sectionManager.getCurrentSection();
            if (currentSection) {
                sectionManager.updateSection(currentSection.id, sectionData);
            }
        } else {
            const section = sectionManager.addSection(sectionData);
            sectionManager.selectSection(section.id);
        }

        this.hideModal();
    }

    /**
     * Delete a section
     */
    deleteSection(sectionId) {
        if (!confirm('Are you sure you want to delete this section?')) {
            return;
        }

        sectionManager.deleteSection(sectionId);
        
        // Select another section if available
        const sections = sectionManager.getAllSections();
        if (sections.length > 0) {
            sectionManager.selectSection(sections[0].id);
        } else {
            editorManager.clear();
            document.getElementById('current-section-title').textContent = 'No section selected';
            document.getElementById('edit-section-btn').style.display = 'none';
        }
    }

    /**
     * Save document
     * @param {boolean} silent - Whether to show success message
     */
    async saveDocument(silent = false) {
        try {
            // Save current section content
            const currentSection = sectionManager.getCurrentSection();
            if (currentSection) {
                const content = editorManager.getContent();
                sectionManager.updateSectionContent(currentSection.id, content);
            }

            const document = {
                id: this.currentDocumentId,
                name: this.currentDocumentName,
                sections: sectionManager.getAllSections()
            };

            const docId = await storage.saveDocument(document);
            this.currentDocumentId = docId;

            if (!silent) {
                alert('Document saved successfully!');
            }
            console.log('Document saved:', docId);
        } catch (error) {
            console.error('Save error:', error);
            if (!silent) {
                alert('Failed to save document: ' + error.message);
            }
        }
    }

    /**
     * Show load dialog
     */
    async showLoadDialog() {
        try {
            const documents = await storage.getAllDocuments();
            
            if (documents.length === 0) {
                alert('No saved documents found');
                return;
            }

            const docList = documents.map((doc, idx) => 
                `${idx + 1}. ${doc.name} (${new Date(doc.modified).toLocaleString()})`
            ).join('\n');

            const choice = prompt(`Select a document to load:\n\n${docList}\n\nEnter number:`);
            
            if (choice) {
                const index = parseInt(choice) - 1;
                if (index >= 0 && index < documents.length) {
                    await this.loadDocument(documents[index].id);
                } else {
                    alert('Invalid selection');
                }
            }
        } catch (error) {
            console.error('Load dialog error:', error);
            alert('Failed to load documents: ' + error.message);
        }
    }

    /**
     * Load document
     * @param {string} id - Document ID
     */
    async loadDocument(id) {
        try {
            const document = await storage.loadDocument(id);
            
            this.currentDocumentId = document.id;
            this.currentDocumentName = document.name;
            document.getElementById('doc-name').value = document.name;

            sectionManager.loadSections(document.sections || []);
            
            // Select first section
            const sections = sectionManager.getAllSections();
            if (sections.length > 0) {
                sectionManager.selectSection(sections[0].id);
            }

            this.renderSections();
            alert('Document loaded successfully!');
        } catch (error) {
            console.error('Load error:', error);
            alert('Failed to load document: ' + error.message);
        }
    }

    /**
     * Update slide preview (placeholder for Phase 2)
     */
    updateSlidePreview() {
        const preview = document.getElementById('slide-preview');
        const sections = sectionManager.getAllSections();
        const slideCount = sections.length; // Simplified for Phase 1

        document.getElementById('slide-count').textContent = `${slideCount} section${slideCount !== 1 ? 's' : ''}`;
        
        // Placeholder preview
        preview.innerHTML = `
            <div class="preview-placeholder">
                <p><strong>${slideCount}</strong> section${slideCount !== 1 ? 's' : ''} created</p>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.5rem;">
                    Slide preview will be available in Phase 2
                </p>
            </div>
        `;
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
const app = new CrossFormatApp();
window.app = app; // Make available globally for inline event handlers

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

export default app;
