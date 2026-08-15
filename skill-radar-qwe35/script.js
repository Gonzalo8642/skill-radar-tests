class AccessibleRadarChart {
    constructor() {
        this.skills = [
            { name: 'Communication', value: 8 },
            { name: 'Problem Solving', value: 7 },
            { name: 'Leadership', value: 6 },
            { name: 'Creativity', value: 8 },
            { name: 'Technical Skills', value: 7 },
            { name: 'Teamwork', value: 9 }
        ];
        
        this.maxValue = 10;
        this.minValue = 0;
        this.maxSkills = 20;
        this.maxSkillNameLength = 50;
        this.maxUrlLength = 8000; // Keep URLs reasonable for sharing
        this.selectedPointIndex = 0;
        this.isDragging = false;
        this.currentDragPoint = null;
        this.theme = localStorage.getItem('theme') || 'light';
        
        this.init();
    }
    
    init() {
        this.setupTheme();
        this.loadFromURL();
        this.setupEventListeners();
        this.createChart();
        this.createControls();
        this.updateChartSummary();
    }
    
    setupTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        this.updateThemeToggle();
    }
    
    updateThemeToggle() {
        const toggle = document.getElementById('theme-toggle');
        const icon = toggle.querySelector('.theme-icon');
        
        if (this.theme === 'dark') {
            icon.textContent = '☀️';
            toggle.setAttribute('aria-label', 'Switch to light mode');
        } else {
            icon.textContent = '🌙';
            toggle.setAttribute('aria-label', 'Switch to dark mode');
        }
    }
    
    setupEventListeners() {
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Help modal
        document.getElementById('help-button').addEventListener('click', () => {
            this.openHelpModal();
        });
        
        document.getElementById('close-help').addEventListener('click', () => {
            this.closeHelpModal();
        });
        
        // Add skill form
        document.getElementById('add-skill-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addSkill();
        });
        
        // Share functionality
        document.getElementById('generate-link').addEventListener('click', () => {
            this.generateShareableLink();
        });
        
        document.getElementById('copy-link').addEventListener('click', () => {
            this.copyShareableLink();
        });
        
        document.getElementById('copy-url-button').addEventListener('click', () => {
            this.copyShareableLink();
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            this.handleKeydown(e);
        });
        
        // Close modal on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeHelpModal();
            }
        });
        
        // Auto-save data
        window.addEventListener('beforeunload', () => {
            this.saveData();
        });
    }
    
    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.theme);
        localStorage.setItem('theme', this.theme);
        this.updateThemeToggle();
        this.announce(`Switched to ${this.theme} mode`);
    }
    
    createChart() {
        const svg = document.getElementById('radar-chart');
        // Expanded viewBox for better label visibility - 800x600
        const width = 800;
        const height = 600;
        const centerX = width / 2;
        const centerY = height / 2;
        // Responsive radius based on screen size
        const isDesktop = window.innerWidth >= 1024;
        const radius = isDesktop ? 240 : 360; // Smaller on desktop, larger on mobile
        
        // Clear existing content
        svg.innerHTML = '';
        
        // Add premium gradient definitions
        const defs = this.createSVGElement('defs');
        
        // Chart area gradient
        const areaGradient = this.createSVGElement('linearGradient', {
            id: 'chartAreaGradient',
            x1: '0%',
            y1: '0%',
            x2: '100%',
            y2: '100%'
        });
        areaGradient.innerHTML = `
            <stop offset="0%" style="stop-color:rgba(148, 163, 184, 0.3);stop-opacity:1" />
            <stop offset="50%" style="stop-color:rgba(100, 116, 139, 0.2);stop-opacity:1" />
            <stop offset="100%" style="stop-color:rgba(71, 85, 105, 0.1);stop-opacity:1" />
        `;
        defs.appendChild(areaGradient);
        
        // Chart stroke gradient
        const strokeGradient = this.createSVGElement('linearGradient', {
            id: 'chartStrokeGradient',
            x1: '0%',
            y1: '0%',
            x2: '100%',
            y2: '100%'
        });
        strokeGradient.innerHTML = `
            <stop offset="0%" style="stop-color:#94a3b8;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#64748b;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#475569;stop-opacity:1" />
        `;
        defs.appendChild(strokeGradient);
        
        svg.appendChild(defs);
        
        // Create grid circles
        for (let i = 1; i <= this.maxValue; i++) {
            const circle = this.createSVGElement('circle', {
                cx: centerX,
                cy: centerY,
                r: (radius / this.maxValue) * i,
                class: 'chart-grid',
                'stroke-dasharray': i === this.maxValue ? 'none' : '5,5'
            });
            svg.appendChild(circle);
        }
        
        // Create axes
        const angleStep = (2 * Math.PI) / this.skills.length;
        
        this.skills.forEach((skill, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            // Axis line
            const line = this.createSVGElement('line', {
                x1: centerX,
                y1: centerY,
                x2: x,
                y2: y,
                class: 'chart-axis'
            });
            svg.appendChild(line);
            
            // Axis label
            const labelDistance = radius + 3;
            const labelX = centerX + Math.cos(angle) * labelDistance;
            const labelY = centerY + Math.sin(angle) * labelDistance;
            
            const label = this.createSVGElement('text', {
                x: labelX,
                y: labelY,
                class: 'chart-axis-label',
                id: `axis-label-${index}`
            });
            label.textContent = skill.name;
            svg.appendChild(label);
        });
        
        // Create data area
        this.updateChartArea();
        
        // Create interactive points
        this.createChartPoints();
        
        
        // Add chart instructions for screen readers
        const instructions = this.createSVGElement('desc');
        instructions.textContent = `Interactive radar chart with ${this.skills.length} skills. Use arrow keys to navigate between points, plus/minus keys to adjust values, and Enter to confirm changes.`;
        svg.insertBefore(instructions, svg.firstChild);
    }
    
    createSVGElement(tag, attributes = {}) {
        const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
        
        Object.entries(attributes).forEach(([key, value]) => {
            element.setAttribute(key, value);
        });
        
        return element;
    }
    
    updateChartArea() {
        const svg = document.getElementById('radar-chart');
        const centerX = 400;
        const centerY = 300;
        const isDesktop = window.innerWidth >= 1024;
        const radius = isDesktop ? 240 : 360;
        const angleStep = (2 * Math.PI) / this.skills.length;
        
        // Remove existing area
        const existingArea = svg.querySelector('.chart-area');
        if (existingArea) {
            existingArea.remove();
        }
        
        // Create path for the data area
        let pathData = '';
        
        this.skills.forEach((skill, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const distance = (radius / this.maxValue) * skill.value;
            const x = centerX + Math.cos(angle) * distance;
            const y = centerY + Math.sin(angle) * distance;
            
            if (index === 0) {
                pathData += `M ${x} ${y}`;
            } else {
                pathData += ` L ${x} ${y}`;
            }
        });
        
        pathData += ' Z';
        
        const area = this.createSVGElement('path', {
            d: pathData,
            class: 'chart-area',
            fill: 'url(#chartAreaGradient)',
            stroke: 'url(#chartStrokeGradient)'
        });
        
        svg.appendChild(area);
    }
    
    createChartPoints() {
        const svg = document.getElementById('radar-chart');
        const centerX = 400;
        const centerY = 300;
        const isDesktop = window.innerWidth >= 1024;
        const radius = isDesktop ? 240 : 360;
        const angleStep = (2 * Math.PI) / this.skills.length;
        
        // Remove existing points
        svg.querySelectorAll('.chart-point').forEach(point => point.remove());
        
        this.skills.forEach((skill, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const distance = (radius / this.maxValue) * skill.value;
            const x = centerX + Math.cos(angle) * distance;
            const y = centerY + Math.sin(angle) * distance;
            
            // Create invisible larger hit area first
            const hitArea = this.createSVGElement('circle', {
                cx: x,
                cy: y,
                r: 12,
                fill: 'transparent',
                class: 'chart-point-hit-area',
                'data-index': index
            });
            
            // Create visible point
            const point = this.createSVGElement('circle', {
                cx: x,
                cy: y,
                r: 6,
                class: 'chart-point',
                'data-index': index,
                'pointer-events': 'none'
            });
            
            // Add event listeners to the hit area for stable interaction
            hitArea.addEventListener('mousedown', (e) => this.startDrag(e, index));
            hitArea.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.startDrag(e, index);
                
                // Add direct touch handlers
                const handleTouchMove = (moveEvent) => {
                    moveEvent.preventDefault();
                    this.handleDrag(moveEvent);
                };
                
                const handleTouchEnd = (endEvent) => {
                    endEvent.preventDefault();
                    this.endDrag();
                    hitArea.removeEventListener('touchmove', handleTouchMove);
                    hitArea.removeEventListener('touchend', handleTouchEnd);
                    document.removeEventListener('touchmove', handleTouchMove);
                    document.removeEventListener('touchend', handleTouchEnd);
                };
                
                hitArea.addEventListener('touchmove', handleTouchMove, { passive: false });
                hitArea.addEventListener('touchend', handleTouchEnd, { passive: false });
                document.addEventListener('touchmove', handleTouchMove, { passive: false });
                document.addEventListener('touchend', handleTouchEnd, { passive: false });
            }, { passive: false });
            hitArea.addEventListener('click', () => this.selectPoint(index));
            
            // Add visual indication for selected point
            if (index === this.selectedPointIndex) {
                point.setAttribute('r', '8');
                point.style.filter = 'drop-shadow(0 0 4px var(--accent-color))';
            }
            
            svg.appendChild(hitArea);
            svg.appendChild(point);
        });
        
        // Remove existing listeners to prevent duplicates
        document.removeEventListener('mousemove', this.boundHandleDrag);
        document.removeEventListener('mouseup', this.boundEndDrag);
        document.removeEventListener('touchmove', this.boundHandleDrag);
        document.removeEventListener('touchend', this.boundEndDrag);
        
        // Create bound methods for proper removal later
        this.boundHandleDrag = (e) => this.handleDrag(e);
        this.boundEndDrag = () => this.endDrag();
        
        // Add mouse and touch move/end listeners to document
        document.addEventListener('mousemove', this.boundHandleDrag);
        document.addEventListener('mouseup', this.boundEndDrag);
        document.addEventListener('touchmove', this.boundHandleDrag, { passive: false });
        document.addEventListener('touchend', this.boundEndDrag);
        
        // Also add touch events to the SVG element for better mobile support
        svg.addEventListener('touchmove', this.boundHandleDrag, { passive: false });
        svg.addEventListener('touchend', this.boundEndDrag);
    }
    
    selectPoint(index) {
        this.selectedPointIndex = index;
        this.createChartPoints(); // Refresh to show selection
        this.announce(`Selected ${this.skills[index].name}: ${this.skills[index].value}`);
    }
    
    startDrag(e, index) {
        e.preventDefault();
        this.isDragging = true;
        this.selectedPointIndex = index;
        this.selectPoint(index);
    }
    
    handleDrag(e) {
        if (!this.isDragging) return;
        
        if (e.type.startsWith('touch')) {
            e.preventDefault();
        }
        
        const svg = document.getElementById('radar-chart');
        const rect = svg.getBoundingClientRect();
        const centerX = 400;
        const centerY = 300;
        const isDesktop = window.innerWidth >= 1024;
        const radius = isDesktop ? 240 : 360;
        
        // Convert screen coordinates to SVG coordinates
        const scaleX = 800 / rect.width;
        const scaleY = 500 / rect.height;
        
        // Get coordinates from mouse or touch event
        const clientX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        const clientY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
        
        const svgX = (clientX - rect.left) * scaleX;
        const svgY = (clientY - rect.top) * scaleY;
        
        const x = svgX - centerX;
        const y = svgY - centerY;
        const distance = Math.sqrt(x * x + y * y);
        
        const newValue = Math.max(0, Math.min(this.maxValue, (distance / radius) * this.maxValue));
        const roundedValue = Math.round(newValue);
        
        if (roundedValue !== this.skills[this.selectedPointIndex].value) {
            this.skills[this.selectedPointIndex].value = roundedValue;
            this.updateChart();
            this.updateControls();
            this.updateChartSummary();
        }
    }
    
    endDrag() {
        if (this.isDragging) {
            this.isDragging = false;
            this.announce(`${this.skills[this.selectedPointIndex].name} updated to ${this.skills[this.selectedPointIndex].value}`);
            this.saveData();
        }
    }
    
    handleKeydown(e) {
        // Only handle chart navigation when focus is on chart or no input is focused
        const activeElement = document.activeElement;
        const isInputFocused = activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA';
        
        if (isInputFocused && !activeElement.classList.contains('chart-point')) {
            return;
        }
        
        const chartPoint = document.querySelector(`.chart-point[data-index="${this.selectedPointIndex}"]`);
        
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                e.preventDefault();
                this.selectedPointIndex = (this.selectedPointIndex + 1) % this.skills.length;
                this.selectPoint(this.selectedPointIndex);
                document.querySelector(`.chart-point[data-index="${this.selectedPointIndex}"]`).focus();
                break;
                
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                this.selectedPointIndex = this.selectedPointIndex === 0 ? 
                    this.skills.length - 1 : this.selectedPointIndex - 1;
                this.selectPoint(this.selectedPointIndex);
                document.querySelector(`.chart-point[data-index="${this.selectedPointIndex}"]`).focus();
                break;
                
            case '+':
            case '=':
            case 'PageUp':
                e.preventDefault();
                this.adjustSkillValue(this.selectedPointIndex, 1);
                break;
                
            case '-':
            case 'PageDown':
                e.preventDefault();
                this.adjustSkillValue(this.selectedPointIndex, -1);
                break;
                
            case 'Enter':
                e.preventDefault();
                this.announce(`${this.skills[this.selectedPointIndex].name} confirmed at ${this.skills[this.selectedPointIndex].value}`);
                break;
                
            case 'Home':
                e.preventDefault();
                this.skills[this.selectedPointIndex].value = 0;
                this.updateAll();
                break;
                
            case 'End':
                e.preventDefault();
                this.skills[this.selectedPointIndex].value = this.maxValue;
                this.updateAll();
                break;
        }
    }
    
    adjustSkillValue(index, delta) {
        const newValue = Math.max(0, Math.min(this.maxValue, this.skills[index].value + delta));
        
        if (newValue !== this.skills[index].value) {
            this.skills[index].value = newValue;
            this.updateAll();
            this.announce(`${this.skills[index].name}: ${newValue}`);
        }
    }
    
    updateAll() {
        this.updateChart();
        this.updateControls();
        this.updateChartSummary();
        this.saveData();
    }
    
    updateChart() {
        this.updateChartArea();
        this.createChartPoints();
    }
    
    createControls() {
        const container = document.getElementById('skill-sliders');
        container.innerHTML = '';
        
        this.skills.forEach((skill, index) => {
            const controlDiv = document.createElement('div');
            controlDiv.className = 'skill-control';
            
            const label = document.createElement('label');
            label.className = 'skill-label';
            label.textContent = skill.name;
            label.setAttribute('for', `skill-${index}`);
            
            const slider = document.createElement('input');
            slider.type = 'range';
            slider.min = '0';
            slider.max = this.maxValue.toString();
            slider.value = skill.value.toString();
            slider.step = '1';
            slider.className = 'skill-slider';
            slider.id = `skill-${index}`;
            slider.setAttribute('aria-label', `${skill.name} level`);
            slider.setAttribute('aria-describedby', `skill-${index}-value`);
            
            slider.addEventListener('input', (e) => {
                const newValue = this.validateSkillValue(e.target.value);
                if (this.skills[index]) {
                    this.skills[index].value = newValue;
                    this.updateChart();
                    this.updateChartSummary();
                    const valueDisplay = document.getElementById(`skill-${index}-value`);
                    if (valueDisplay) {
                        valueDisplay.textContent = newValue;
                    }
                }
            });
            
            slider.addEventListener('change', () => {
                this.announce(`${skill.name} set to ${this.skills[index].value}`);
                this.saveData();
            });
            
            const valueDisplay = document.createElement('span');
            valueDisplay.className = 'skill-value';
            valueDisplay.id = `skill-${index}-value`;
            valueDisplay.textContent = skill.value;
            valueDisplay.setAttribute('aria-live', 'polite');
            
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'skill-actions';
            
            const editButton = document.createElement('button');
            editButton.textContent = '✏️';
            editButton.setAttribute('aria-label', `Edit ${skill.name}`);
            editButton.addEventListener('click', () => this.editSkillName(index));
            
            const deleteButton = document.createElement('button');
            deleteButton.textContent = '🗑️';
            deleteButton.setAttribute('aria-label', `Delete ${skill.name}`);
            deleteButton.addEventListener('click', () => this.deleteSkill(index));
            
            actionsDiv.appendChild(editButton);
            actionsDiv.appendChild(deleteButton);
            
            controlDiv.appendChild(label);
            controlDiv.appendChild(slider);
            controlDiv.appendChild(valueDisplay);
            controlDiv.appendChild(actionsDiv);
            
            container.appendChild(controlDiv);
        });
    }
    
    updateControls() {
        this.skills.forEach((skill, index) => {
            const slider = document.getElementById(`skill-${index}`);
            const valueDisplay = document.getElementById(`skill-${index}-value`);
            
            if (slider && valueDisplay) {
                slider.value = skill.value;
                valueDisplay.textContent = skill.value;
            }
        });
    }
    
    // Security validation methods
    sanitizeSkillName(name) {
        if (typeof name !== 'string') return '';
        
        // Remove HTML tags and limit length
        const sanitized = name
            .replace(/<[^>]*>/g, '') // Remove HTML tags
            .replace(/[<>"'&]/g, '') // Remove potentially dangerous characters
            .trim()
            .slice(0, this.maxSkillNameLength);
            
        // Only allow alphanumeric, spaces, and common programming symbols
        return sanitized.match(/^[a-zA-Z0-9\s\-\+\#\.\/]*$/) ? sanitized : '';
    }
    
    validateSkillValue(value) {
        const num = Number(value);
        if (isNaN(num)) return this.minValue;
        return Math.max(this.minValue, Math.min(this.maxValue, Math.round(num)));
    }
    
    validateSkillsArray(skills) {
        if (!Array.isArray(skills)) return [];
        
        // Limit number of skills
        const limitedSkills = skills.slice(0, this.maxSkills);
        
        return limitedSkills
            .map(skill => ({
                name: this.sanitizeSkillName(skill.name),
                value: this.validateSkillValue(skill.value)
            }))
            .filter(skill => skill.name.length > 0); // Remove empty names
    }
    
    // Compact URL encoding methods
    encodeSkillsCompact(skills) {
        // Format: name1:value1,name2:value2
        return skills.map(skill => `${encodeURIComponent(skill.name)}:${skill.value}`).join(',');
    }
    
    decodeSkillsCompact(encoded) {
        try {
            return encoded.split(',').map(pair => {
                const [name, value] = pair.split(':');
                return {
                    name: decodeURIComponent(name),
                    value: parseInt(value, 10)
                };
            });
        } catch (error) {
            return [];
        }
    }
    
    loadFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Try new compact format first (parameter 's')
        const compactParam = urlParams.get('s');
        if (compactParam) {
            // Check URL length to prevent excessive data
            if (compactParam.length > this.maxUrlLength) {
                this.showAlert('Shared link is too long and may be malicious');
                this.restoreData();
                return;
            }
            
            try {
                const skills = this.decodeSkillsCompact(compactParam);
                const validSkills = this.validateSkillsArray(skills);
                
                if (validSkills.length > 0) {
                    this.skills = validSkills;
                    this.selectedPointIndex = 0;
                    this.announce(`Loaded ${validSkills.length} skills from URL`);
                    return;
                } else {
                    this.showAlert('No valid skills found in shared link');
                }
            } catch (error) {
                console.warn('Failed to load skills from compact URL:', error);
                this.showAlert('Invalid shared link format');
            }
        }
        
        // Fallback to old JSON format (parameter 'skills') for backward compatibility
        const skillsParam = urlParams.get('skills');
        if (skillsParam) {
            // Check URL length to prevent excessive data
            if (skillsParam.length > this.maxUrlLength) {
                this.showAlert('Shared link is too long and may be malicious');
                this.restoreData();
                return;
            }
            
            try {
                const decodedSkills = decodeURIComponent(skillsParam);
                
                // Additional length check after decoding
                if (decodedSkills.length > this.maxUrlLength * 2) {
                    this.showAlert('Shared data is too large and may be malicious');
                    this.restoreData();
                    return;
                }
                
                const skills = JSON.parse(decodedSkills);
                const validSkills = this.validateSkillsArray(skills);
                
                if (validSkills.length > 0) {
                    this.skills = validSkills;
                    this.selectedPointIndex = 0;
                    this.announce(`Loaded ${validSkills.length} skills from URL`);
                    return;
                } else {
                    this.showAlert('No valid skills found in shared link');
                }
            } catch (error) {
                console.warn('Failed to load skills from JSON URL:', error);
                this.showAlert('Invalid shared link format');
            }
        }
        
        // Fallback to localStorage if no valid URL params
        this.restoreData();
    }
    
    generateShareableLink() {
        // Validate skills before generating link
        const validatedSkills = this.validateSkillsArray(this.skills);
        const compactSkills = this.encodeSkillsCompact(validatedSkills);
        const baseUrl = window.location.origin + window.location.pathname;
        const shareUrl = `${baseUrl}?s=${compactSkills}`;
        
        // Check URL length
        if (shareUrl.length > this.maxUrlLength) {
            this.showAlert(`URL too long (${shareUrl.length} chars). Try removing some skills.`);
            return;
        }
        
        const shareUrlInput = document.getElementById('share-url');
        const shareUrlContainer = document.getElementById('share-url-container');
        const copyButton = document.getElementById('copy-link');
        
        shareUrlInput.value = shareUrl;
        shareUrlContainer.style.display = 'block';
        copyButton.disabled = false;
        
        // Update URL without triggering a page reload
        history.pushState(null, '', shareUrl);
        
        this.announce('Shareable link generated');
    }
    
    copyShareableLink() {
        const shareUrlInput = document.getElementById('share-url');
        
        if (shareUrlInput.value) {
            navigator.clipboard.writeText(shareUrlInput.value).then(() => {
                this.announce('Link copied to clipboard');
            }).catch(() => {
                // Fallback for browsers that don't support clipboard API
                shareUrlInput.select();
                shareUrlInput.setSelectionRange(0, 99999);
                document.execCommand('copy');
                this.announce('Link copied to clipboard');
            });
        }
    }
    
    updateChartSummary() {
        const summary = document.getElementById('chart-summary');
        const skillSummaries = this.skills.map(skill => {
            const level = skill.value <= 3 ? 'low' : skill.value <= 7 ? 'medium' : 'high';
            return `${skill.name}: ${level} (${skill.value})`;
        });
        
        summary.textContent = `Skills overview: ${skillSummaries.join(', ')}`;
    }
    
    addSkill() {
        const input = document.getElementById('new-skill-name');
        const rawSkillName = input.value;
        const skillName = this.sanitizeSkillName(rawSkillName);
        
        if (!skillName) {
            this.showAlert('Please enter a valid skill name (letters, numbers, spaces, -, +, #, ., /)');
            return;
        }
        
        if (this.skills.length >= this.maxSkills) {
            this.showAlert(`Maximum ${this.maxSkills} skills allowed`);
            return;
        }
        
        if (this.skills.some(skill => skill.name.toLowerCase() === skillName.toLowerCase())) {
            this.showAlert('Skill already exists');
            return;
        }
        
        this.skills.push({ name: skillName, value: 1 });
        input.value = '';
        
        this.createChart();
        this.createControls();
        this.updateChartSummary();
        this.saveData();
        
        this.announce(`Added skill: ${skillName}`);
    }
    
    editSkillName(index) {
        const currentName = this.skills[index].name;
        const rawNewName = prompt(`Edit skill name:`, currentName);
        
        if (rawNewName) {
            const newName = this.sanitizeSkillName(rawNewName);
            
            if (!newName) {
                this.showAlert('Please enter a valid skill name (letters, numbers, spaces, -, +, #, ., /)');
                return;
            }
            
            if (newName !== currentName) {
                if (this.skills.some((skill, i) => i !== index && skill.name.toLowerCase() === newName.toLowerCase())) {
                    this.showAlert('Skill name already exists');
                    return;
                }
                
                this.skills[index].name = newName;
                
                this.createChart();
                this.createControls();
                this.updateChartSummary();
                this.saveData();
                
                this.announce(`Renamed skill to: ${newName}`);
            }
        }
    }
    
    deleteSkill(index) {
        if (this.skills.length <= 3) {
            this.showAlert('You must have at least 3 skills');
            return;
        }
        
        const skillName = this.skills[index].name;
        
        if (confirm(`Delete skill "${skillName}"?`)) {
            this.skills.splice(index, 1);
            
            // Adjust selected point index if necessary
            if (this.selectedPointIndex >= index && this.selectedPointIndex > 0) {
                this.selectedPointIndex--;
            }
            
            this.createChart();
            this.createControls();
                this.updateChartSummary();
            this.saveData();
            
            this.announce(`Deleted skill: ${skillName}`);
        }
    }
    
    
    openHelpModal() {
        const modal = document.getElementById('help-modal');
        modal.setAttribute('aria-hidden', 'false');
        
        // Focus the close button
        setTimeout(() => {
            document.getElementById('close-help').focus();
        }, 100);
        
        // Trap focus in modal
        this.trapFocus(modal);
    }
    
    closeHelpModal() {
        const modal = document.getElementById('help-modal');
        modal.setAttribute('aria-hidden', 'true');
        
        // Return focus to help button
        document.getElementById('help-button').focus();
    }
    
    trapFocus(element) {
        const focusableElements = element.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        element.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        });
    }
    
    announce(message) {
        const announcements = document.getElementById('announcements');
        announcements.textContent = message;
        
        // Clear after a delay to prevent cluttering
        setTimeout(() => {
            if (announcements.textContent === message) {
                announcements.textContent = '';
            }
        }, 3000);
    }
    
    showAlert(message) {
        const alerts = document.getElementById('alerts');
        alerts.textContent = message;
        
        setTimeout(() => {
            if (alerts.textContent === message) {
                alerts.textContent = '';
            }
        }, 5000);
    }
    
    saveData() {
        try {
            localStorage.setItem('skills-radar-data', JSON.stringify(this.skills));
        } catch (error) {
            console.warn('Failed to save data to localStorage:', error);
        }
    }
    
    restoreData() {
        try {
            const saved = localStorage.getItem('skills-radar-data');
            if (saved) {
                const data = JSON.parse(saved);
                const validSkills = this.validateSkillsArray(data);
                if (validSkills.length > 0) {
                    this.skills = validSkills;
                    this.createChart();
                    this.createControls();
                    this.updateChartSummary();
                }
            }
        } catch (error) {
            console.warn('Failed to restore data from localStorage:', error);
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check for system theme preference
    if (!localStorage.getItem('theme')) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        localStorage.setItem('theme', prefersDark ? 'dark' : 'light');
    }
    
    // Initialize the radar chart
    new AccessibleRadarChart();
    
});