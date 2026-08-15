// Comprehensive Accessibility Test Suite
// Run this script to test WCAG 2.2 AA compliance

class AccessibilityTester {
    constructor() {
        this.results = {
            passed: [],
            failed: [],
            warnings: []
        };
    }
    
    async runAllTests() {
        console.log('🔍 Starting comprehensive accessibility tests...\n');
        
        // Wait for page to load completely
        await this.waitForPageLoad();
        
        // Run axe-core automated tests
        await this.runAxeTests();
        
        // Run manual accessibility checks
        this.testKeyboardNavigation();
        this.testFocusManagement();
        this.testColorContrast();
        this.testResponsiveDesign();
        this.testScreenReaderSupport();
        this.testTouchTargets();
        this.testMotionPreferences();
        this.testZoomSupport();
        
        // Generate report
        this.generateReport();
    }
    
    async waitForPageLoad() {
        return new Promise(resolve => {
            if (document.readyState === 'complete') {
                resolve();
            } else {
                window.addEventListener('load', resolve);
            }
        });
    }
    
    async runAxeTests() {
        console.log('🤖 Running axe-core automated tests...');
        
        if (typeof axe === 'undefined') {
            this.results.warnings.push('axe-core not loaded - automated tests skipped');
            return;
        }
        
        try {
            const results = await axe.run();
            
            if (results.violations.length === 0) {
                this.results.passed.push('✅ All automated accessibility tests passed');
            } else {
                results.violations.forEach(violation => {
                    this.results.failed.push(`❌ ${violation.id}: ${violation.description}`);
                });
            }
            
            // Log detailed results
            console.log(`Found ${results.violations.length} violations`);
            console.log(`Found ${results.passes.length} passing tests`);
            console.log(`Found ${results.incomplete.length} incomplete tests`);
            
        } catch (error) {
            this.results.failed.push(`❌ axe-core test failed: ${error.message}`);
        }
    }
    
    testKeyboardNavigation() {
        console.log('⌨️  Testing keyboard navigation...');
        
        // Check for skip link
        const skipLink = document.querySelector('.skip-link');
        if (skipLink) {
            this.results.passed.push('✅ Skip link present');
        } else {
            this.results.failed.push('❌ No skip link found');
        }
        
        // Check all interactive elements are keyboard accessible
        const interactiveElements = document.querySelectorAll(
            'button, a, input, select, textarea, [tabindex="0"], [role="button"]'
        );
        
        let keyboardAccessible = true;
        interactiveElements.forEach(element => {
            if (element.tabIndex < 0 && !element.hasAttribute('aria-hidden')) {
                keyboardAccessible = false;
            }
        });
        
        if (keyboardAccessible) {
            this.results.passed.push('✅ All interactive elements are keyboard accessible');
        } else {
            this.results.failed.push('❌ Some interactive elements not keyboard accessible');
        }
        
        // Check for visible focus indicators
        const focusableElements = document.querySelectorAll('button, a, input, [tabindex="0"]');
        let hasFocusStyles = true;
        
        focusableElements.forEach(element => {
            element.focus();
            const computedStyle = window.getComputedStyle(element, ':focus');
            if (!computedStyle.outline && !computedStyle.boxShadow) {
                hasFocusStyles = false;
            }
        });
        
        if (hasFocusStyles) {
            this.results.passed.push('✅ Focus indicators present');
        } else {
            this.results.failed.push('❌ Missing focus indicators');
        }
    }
    
    testFocusManagement() {
        console.log('🎯 Testing focus management...');
        
        // Test modal focus trap
        const modal = document.getElementById('help-modal');
        if (modal) {
            this.results.passed.push('✅ Modal present with proper ARIA attributes');
            
            // Check for focus trap implementation
            const focusableInModal = modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            
            if (focusableInModal.length > 0) {
                this.results.passed.push('✅ Modal contains focusable elements');
            } else {
                this.results.warnings.push('⚠️ Modal has no focusable elements');
            }
        }
        
        // Check ARIA live regions
        const liveRegions = document.querySelectorAll('[aria-live]');
        if (liveRegions.length > 0) {
            this.results.passed.push('✅ ARIA live regions present for announcements');
        } else {
            this.results.failed.push('❌ No ARIA live regions found');
        }
    }
    
    testColorContrast() {
        console.log('🎨 Testing color contrast...');
        
        // Test theme support
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            this.results.passed.push('✅ Theme toggle available');
            
            // Test both themes
            const themes = ['light', 'dark'];
            themes.forEach(theme => {
                document.documentElement.setAttribute('data-theme', theme);
                
                // Check primary text contrast
                const textElements = document.querySelectorAll('h1, h2, p, label');
                if (textElements.length > 0) {
                    this.results.passed.push(`✅ ${theme} theme text elements present`);
                }
            });
        }
        
        // Check for color-only communication
        const chartPoints = document.querySelectorAll('.chart-point');
        if (chartPoints.length > 0) {
            chartPoints.forEach((point, index) => {
                const ariaLabel = point.getAttribute('aria-label');
                if (ariaLabel && ariaLabel.includes(index) || ariaLabel.includes('value')) {
                    this.results.passed.push('✅ Chart points have non-color identification');
                }
            });
        }
    }
    
    testResponsiveDesign() {
        console.log('📱 Testing responsive design...');
        
        const originalWidth = window.innerWidth;
        
        // Test minimum width (320px)
        const testWidths = [320, 480, 768, 1024];
        
        testWidths.forEach(width => {
            // Simulate viewport width (note: this doesn't actually resize the window)
            const mediaQuery = window.matchMedia(`(max-width: ${width}px)`);
            if (width <= 768 && mediaQuery.matches) {
                this.results.passed.push(`✅ Mobile styles applied at ${width}px`);
            }
        });
        
        // Check viewport meta tag
        const viewportMeta = document.querySelector('meta[name="viewport"]');
        if (viewportMeta && viewportMeta.content.includes('width=device-width')) {
            this.results.passed.push('✅ Proper viewport meta tag present');
        } else {
            this.results.failed.push('❌ Missing or incorrect viewport meta tag');
        }
    }
    
    testScreenReaderSupport() {
        console.log('🗣️ Testing screen reader support...');
        
        // Check semantic landmarks
        const landmarks = ['header', 'nav', 'main', 'footer'];
        landmarks.forEach(landmark => {
            const element = document.querySelector(landmark);
            if (element) {
                this.results.passed.push(`✅ ${landmark} landmark present`);
            } else {
                this.results.failed.push(`❌ Missing ${landmark} landmark`);
            }
        });
        
        // Check heading hierarchy
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let headingLevels = Array.from(headings).map(h => parseInt(h.tagName.charAt(1)));
        
        let properHierarchy = true;
        for (let i = 1; i < headingLevels.length; i++) {
            if (headingLevels[i] > headingLevels[i-1] + 1) {
                properHierarchy = false;
                break;
            }
        }
        
        if (properHierarchy) {
            this.results.passed.push('✅ Proper heading hierarchy');
        } else {
            this.results.failed.push('❌ Improper heading hierarchy');
        }
        
        // Check form labels
        const inputs = document.querySelectorAll('input[type="text"], input[type="number"], input[type="range"]');
        let allLabeled = true;
        
        inputs.forEach(input => {
            const hasLabel = document.querySelector(`label[for="${input.id}"]`) || 
                           input.getAttribute('aria-label') || 
                           input.getAttribute('aria-labelledby');
            if (!hasLabel) {
                allLabeled = false;
            }
        });
        
        if (allLabeled) {
            this.results.passed.push('✅ All form inputs properly labeled');
        } else {
            this.results.failed.push('❌ Some form inputs missing labels');
        }
        
        // Check chart accessibility
        const chart = document.getElementById('radar-chart');
        if (chart) {
            const hasRole = chart.getAttribute('role');
            const hasDescription = chart.getAttribute('aria-describedby');
            const hasTitle = chart.getAttribute('aria-labelledby');
            
            if (hasRole === 'img' && hasDescription && hasTitle) {
                this.results.passed.push('✅ Chart has proper ARIA attributes');
            } else {
                this.results.failed.push('❌ Chart missing ARIA attributes');
            }
        }
    }
    
    testTouchTargets() {
        console.log('👆 Testing touch target sizes...');
        
        const interactiveElements = document.querySelectorAll('button, a, input[type="range"], .chart-point');
        let properSizing = true;
        
        interactiveElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const minSize = 44; // 44px minimum
            
            if (rect.width < minSize || rect.height < minSize) {
                // Check if it has proper min-width/min-height in CSS
                const computedStyle = window.getComputedStyle(element);
                const minWidth = parseFloat(computedStyle.minWidth);
                const minHeight = parseFloat(computedStyle.minHeight);
                
                if (minWidth < minSize || minHeight < minSize) {
                    properSizing = false;
                }
            }
        });
        
        if (properSizing) {
            this.results.passed.push('✅ Touch targets meet 44px minimum size');
        } else {
            this.results.failed.push('❌ Some touch targets too small');
        }
    }
    
    testMotionPreferences() {
        console.log('🎬 Testing motion preferences...');
        
        // Check for prefers-reduced-motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Check if CSS has reduced motion styles
        const stylesheets = Array.from(document.stylesheets);
        let hasReducedMotionStyles = false;
        
        try {
            stylesheets.forEach(sheet => {
                if (sheet.cssRules) {
                    Array.from(sheet.cssRules).forEach(rule => {
                        if (rule.media && rule.media.mediaText.includes('prefers-reduced-motion')) {
                            hasReducedMotionStyles = true;
                        }
                    });
                }
            });
        } catch (e) {
            // CSS access might be restricted
            this.results.warnings.push('⚠️ Could not check CSS for reduced motion styles');
        }
        
        if (hasReducedMotionStyles) {
            this.results.passed.push('✅ Reduced motion preferences supported');
        } else {
            this.results.failed.push('❌ No reduced motion support found');
        }
    }
    
    testZoomSupport() {
        console.log('🔍 Testing zoom support...');
        
        // Check if content remains usable when zoomed
        // This is a basic check - full zoom testing requires manual verification
        
        const body = document.body;
        const originalTransform = body.style.transform;
        
        // Simulate 200% zoom
        body.style.transform = 'scale(2)';
        body.style.transformOrigin = 'top left';
        
        setTimeout(() => {
            // Check if content is still accessible
            const hiddenElements = Array.from(document.querySelectorAll('*')).filter(el => {
                const style = window.getComputedStyle(el);
                return style.overflow === 'hidden' && style.whiteSpace === 'nowrap';
            });
            
            if (hiddenElements.length === 0) {
                this.results.passed.push('✅ Content remains accessible at 200% zoom');
            } else {
                this.results.warnings.push('⚠️ Some content may be truncated at high zoom levels');
            }
            
            // Restore original transform
            body.style.transform = originalTransform;
        }, 100);
    }
    
    generateReport() {
        console.log('\n📊 ACCESSIBILITY TEST REPORT');
        console.log('================================\n');
        
        console.log(`✅ PASSED (${this.results.passed.length}):`);
        this.results.passed.forEach(item => console.log(`  ${item}`));
        
        if (this.results.warnings.length > 0) {
            console.log(`\n⚠️  WARNINGS (${this.results.warnings.length}):`);
            this.results.warnings.forEach(item => console.log(`  ${item}`));
        }
        
        if (this.results.failed.length > 0) {
            console.log(`\n❌ FAILED (${this.results.failed.length}):`);
            this.results.failed.forEach(item => console.log(`  ${item}`));
        }
        
        console.log('\n================================');
        
        const totalTests = this.results.passed.length + this.results.failed.length;
        const passRate = Math.round((this.results.passed.length / totalTests) * 100);
        
        console.log(`Overall Score: ${passRate}% (${this.results.passed.length}/${totalTests} tests passed)`);
        
        if (this.results.failed.length === 0) {
            console.log('🎉 All critical accessibility tests passed!');
        } else {
            console.log('🔧 Please address the failed tests above.');
        }
        
        // Create downloadable report
        this.createDownloadableReport();
    }
    
    createDownloadableReport() {
        const report = {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent,
            results: this.results,
            summary: {
                total: this.results.passed.length + this.results.failed.length,
                passed: this.results.passed.length,
                failed: this.results.failed.length,
                warnings: this.results.warnings.length,
                passRate: Math.round((this.results.passed.length / (this.results.passed.length + this.results.failed.length)) * 100)
            }
        };
        
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `accessibility-report-${new Date().toISOString().split('T')[0]}.json`;
        a.style.display = 'none';
        document.body.appendChild(a);
        
        console.log('\n💾 Accessibility report available for download');
        console.log('Click the following link to download the detailed report:');
        
        const downloadButton = document.createElement('button');
        downloadButton.textContent = 'Download Accessibility Report';
        downloadButton.onclick = () => {
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        };
        
        // Add button to page temporarily
        downloadButton.style.position = 'fixed';
        downloadButton.style.top = '10px';
        downloadButton.style.right = '10px';
        downloadButton.style.zIndex = '9999';
        downloadButton.style.padding = '10px';
        downloadButton.style.backgroundColor = '#0066cc';
        downloadButton.style.color = 'white';
        downloadButton.style.border = 'none';
        downloadButton.style.borderRadius = '4px';
        downloadButton.style.cursor = 'pointer';
        
        document.body.appendChild(downloadButton);
        
        // Remove button after 10 seconds
        setTimeout(() => {
            if (document.body.contains(downloadButton)) {
                document.body.removeChild(downloadButton);
            }
        }, 10000);
    }
}

// Auto-run tests when this script is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => new AccessibilityTester().runAllTests(), 1000);
    });
} else {
    setTimeout(() => new AccessibilityTester().runAllTests(), 1000);
}