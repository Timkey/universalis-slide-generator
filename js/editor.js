/**
 * Editor Manager for CrossFormat
 * Handles Quill editor initialization and formatting
 */

class EditorManager {
    constructor() {
        this.quill = null;
        this.currentFormat = 'body';
    }

    /**
     * Initialize the Quill editor
     * @param {string} containerId - Container element ID
     * @returns {Object} Quill instance
     */
    init(containerId) {
        const toolbarOptions = [
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'indent': '-1' }, { 'indent': '+1' }],
            [{ 'align': [] }],
            ['clean']
        ];

        this.quill = new Quill(`#${containerId}`, {
            theme: 'snow',
            modules: {
                toolbar: toolbarOptions
            },
            placeholder: 'Start typing your content here...'
        });

        console.log('Editor initialized');
        return this.quill;
    }

    /**
     * Get the Quill instance
     * @returns {Object} Quill instance
     */
    getEditor() {
        return this.quill;
    }

    /**
     * Set editor content
     * @param {Object} delta - Quill Delta object or HTML string
     */
    setContent(delta) {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        if (typeof delta === 'string') {
            this.quill.clipboard.dangerouslyPasteHTML(delta);
        } else {
            this.quill.setContents(delta);
        }
    }

    /**
     * Get editor content
     * @returns {Object} Quill Delta object
     */
    getContent() {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        return this.quill.getContents();
    }

    /**
     * Get editor text content
     * @returns {string} Plain text
     */
    getText() {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        return this.quill.getText();
    }

    /**
     * Get editor HTML content
     * @returns {string} HTML string
     */
    getHTML() {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        return this.quill.root.innerHTML;
    }

    /**
     * Clear editor content
     */
    clear() {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        this.quill.setText('');
    }

    /**
     * Apply formatting to selected text
     * @param {string} format - Format type (heading, body, bullets)
     */
    applyFormat(format) {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        this.currentFormat = format;

        const selection = this.quill.getSelection();
        if (!selection) return;

        switch (format) {
            case 'heading':
                this.quill.formatLine(selection.index, selection.length, {
                    'header': 2,
                    'bold': true
                });
                break;
            case 'body':
                this.quill.formatLine(selection.index, selection.length, {
                    'header': false,
                    'list': false
                });
                break;
            case 'bullets':
                this.quill.formatLine(selection.index, selection.length, {
                    'list': 'bullet'
                });
                break;
        }

        console.log('Format applied:', format);
    }

    /**
     * Set font size
     * @param {number} size - Font size in points
     */
    setFontSize(size) {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        const selection = this.quill.getSelection();
        if (!selection || selection.length === 0) {
            // Set for next input if no selection
            this.quill.format('size', `${size}pt`);
        } else {
            // Apply to selection
            this.quill.formatText(selection.index, selection.length, {
                'size': `${size}pt`
            });
        }

        console.log('Font size set:', size);
    }

    /**
     * Set text color
     * @param {string} color - Hex color code
     */
    setColor(color) {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        const selection = this.quill.getSelection();
        if (!selection || selection.length === 0) {
            // Set for next input if no selection
            this.quill.format('color', color);
        } else {
            // Apply to selection
            this.quill.formatText(selection.index, selection.length, {
                'color': color
            });
        }

        console.log('Color set:', color);
    }

    /**
     * Focus the editor
     */
    focus() {
        if (this.quill) {
            this.quill.focus();
        }
    }

    /**
     * Enable/disable editor
     * @param {boolean} enabled - Whether editor should be enabled
     */
    setEnabled(enabled) {
        if (this.quill) {
            this.quill.enable(enabled);
        }
    }

    /**
     * Add change listener
     * @param {Function} callback - Callback function
     */
    onChange(callback) {
        if (this.quill) {
            this.quill.on('text-change', callback);
        }
    }

    /**
     * Convert editor content to structured content blocks
     * @returns {Array} Array of content blocks
     */
    getStructuredContent() {
        if (!this.quill) {
            throw new Error('Editor not initialized');
        }

        const delta = this.quill.getContents();
        const blocks = [];
        let currentBlock = null;

        delta.ops.forEach(op => {
            if (typeof op.insert === 'string') {
                const text = op.insert.trim();
                if (!text) return;

                const attributes = op.attributes || {};
                
                // Determine block type
                let type = 'body';
                if (attributes.header) {
                    type = 'heading';
                } else if (attributes.list) {
                    type = 'bullets';
                }

                // Create or update current block
                if (!currentBlock || currentBlock.type !== type) {
                    currentBlock = {
                        type: type,
                        text: text,
                        fontSize: this.parseFontSize(attributes.size),
                        fontFamily: attributes.font || 'Arial',
                        color: attributes.color || '#000000',
                        bold: attributes.bold || false,
                        italic: attributes.italic || false
                    };
                    blocks.push(currentBlock);
                } else {
                    currentBlock.text += ' ' + text;
                }
            }
        });

        return blocks;
    }

    /**
     * Parse font size from Quill format
     * @param {string} size - Size string (e.g., '24pt')
     * @returns {number} Font size as number
     */
    parseFontSize(size) {
        if (!size) return 24; // Default
        const match = size.match(/(\d+)/);
        return match ? parseInt(match[1]) : 24;
    }
}

export default new EditorManager();
