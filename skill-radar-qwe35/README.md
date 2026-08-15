# Accessible Skills Radar Chart

A fully accessible, interactive radar chart for displaying and managing skill levels. Built with WCAG 2.2 AA compliance in mind, supporting keyboard navigation, screen readers, and various assistive technologies.

## Features

### 🎯 Interactive Radar Chart
- **SVG-based visualization** for optimal accessibility and scalability
- **Multiple interaction methods**:
  - Mouse: Click and drag chart points
  - Touch: Drag points on mobile devices
  - Keyboard: Arrow keys to navigate, +/- to adjust values
- **Real-time updates** with smooth animations (respects `prefers-reduced-motion`)
- **Dynamic skill management**: Add, rename, and remove skills

### ♿ Accessibility Features
- **WCAG 2.2 AA compliant** with comprehensive keyboard navigation
- **Screen reader optimized** with proper ARIA labels and live regions
- **High contrast support** with 4.5:1 text contrast ratios
- **Touch-friendly** with 44×44px minimum touch targets
- **Zoom support** up to 400% without loss of functionality
- **Focus management** with visible focus indicators
- **Semantic HTML structure** with proper landmarks

### 🎨 Design & Theming
- **Light/Dark mode toggle** that respects `prefers-color-scheme`
- **Responsive design** supporting 320px+ screen widths
- **Reduced motion support** for users with vestibular disorders
- **Clean, minimal interface** focused on usability

### 📊 Data Management
- **Sortable data table** synchronized with the chart
- **JSON import/export** for data portability
- **LocalStorage persistence** to save your progress
- **Skill validation** to ensure data integrity

## Quick Start

1. **Open the website**: Simply open `index.html` in a modern web browser
2. **Interact with the chart**: 
   - Click and drag points to adjust skill levels
   - Use the sliders for precise control
   - Add new skills with the form
3. **Keyboard navigation**: Press `?` for keyboard shortcuts help
4. **Save your data**: Export as JSON or let it auto-save locally

## Keyboard Controls

| Key | Action |
|-----|--------|
| `Tab` | Navigate between interface elements |
| `Arrow Keys` | Navigate between chart points |
| `+` / `Page Up` | Increase selected skill value |
| `-` / `Page Down` | Decrease selected skill value |
| `Enter` | Confirm value change |
| `Home` | Set skill to minimum (0) |
| `End` | Set skill to maximum (10) |
| `Escape` | Close dialogs or cancel operations |
| `?` | Show keyboard shortcuts help |

## Browser Support

- **Modern browsers** with ES6+ support
- **Chrome 80+**, **Firefox 75+**, **Safari 13+**, **Edge 80+**
- **Mobile browsers** on iOS Safari and Chrome Mobile
- **Screen readers**: NVDA, JAWS, VoiceOver, ORCA

## File Structure

```
├── index.html              # Main HTML structure
├── styles.css              # CSS with accessibility features
├── script.js               # Main application logic
├── accessibility-test.js   # Automated accessibility testing
└── README.md               # This documentation
```

## Accessibility Implementation Details

### Visual Design
- **Color contrast**: All text meets WCAG AA standards (4.5:1 for normal text, 3:1 for large text)
- **Focus indicators**: 2px blue outline with 2px offset for all interactive elements
- **Color independence**: Information isn't conveyed through color alone
- **Responsive typography**: Scales appropriately with zoom levels

### Keyboard Navigation
- **Tab order**: Logical progression through interface elements
- **Focus trapping**: Modal dialogs contain focus appropriately
- **Skip links**: Quick navigation to main content
- **Chart navigation**: Arrow keys move between data points

### Screen Reader Support
- **Semantic structure**: Proper heading hierarchy (h1 → h2 → h3)
- **Landmarks**: Clear sections with `header`, `nav`, `main`, `footer`
- **ARIA labels**: Descriptive labels for all interactive elements
- **Live regions**: Announcements for dynamic content changes
- **Chart descriptions**: Text alternatives for visual data

### Form Accessibility
- **Label association**: All inputs properly labeled
- **Error handling**: Clear error messages with ARIA alerts
- **Help text**: Contextual assistance for complex controls
- **Validation**: Real-time feedback with appropriate ARIA attributes

### Touch and Mobile
- **Touch targets**: Minimum 44×44px for all interactive elements
- **Gesture support**: Drag interactions work on touch devices
- **Responsive design**: Adapts from 320px to desktop widths
- **Orientation support**: Works in both portrait and landscape

## Testing

### Automated Testing
The site includes automated accessibility testing with axe-core:

1. **Run tests**: Open the browser console after page load
2. **View results**: Automated tests run and display results
3. **Download report**: Click the temporary download button for detailed results

### Manual Testing Checklist

#### Keyboard Navigation
- [ ] Tab through all interactive elements
- [ ] All functionality available via keyboard
- [ ] Focus indicators clearly visible
- [ ] Skip link works properly
- [ ] Modal focus trapping works

#### Screen Reader Testing
- [ ] Test with NVDA (Windows), VoiceOver (Mac), or ORCA (Linux)
- [ ] All content announced appropriately
- [ ] Chart data accessible via table view
- [ ] Live regions announce updates
- [ ] Form labels read correctly

#### Visual Testing
- [ ] Test at 200% and 400% zoom levels
- [ ] Test in high contrast mode
- [ ] Verify color contrast ratios
- [ ] Test with reduced motion enabled
- [ ] Check responsive design at various screen sizes

#### Touch Testing
- [ ] All buttons easily tappable on mobile
- [ ] Drag interactions work smoothly
- [ ] No accidental activations
- [ ] Gesture alternatives available

## Development

### Adding New Features
When extending the application, ensure:

1. **Keyboard accessibility**: All new interactive elements support keyboard navigation
2. **Screen reader support**: Add appropriate ARIA labels and roles
3. **Focus management**: Maintain logical tab order
4. **Responsive design**: Test at multiple screen sizes
5. **Color contrast**: Verify all new colors meet WCAG standards

### Testing New Changes
1. Run the included accessibility test suite
2. Test with actual assistive technologies
3. Validate HTML and check for ARIA errors
4. Test keyboard-only navigation
5. Verify touch target sizes on mobile

## Performance

- **Lightweight**: No external dependencies except axe-core for testing
- **Fast rendering**: SVG-based chart with optimized updates
- **Efficient storage**: Minimal localStorage usage
- **Responsive images**: Vector graphics scale without quality loss

## License

This project is built as an educational example of accessible web development. Feel free to use and modify for your own projects while maintaining accessibility standards.

## Contributing

When contributing to this project:

1. **Maintain accessibility**: All changes must pass WCAG 2.2 AA standards
2. **Test thoroughly**: Use both automated and manual testing
3. **Document changes**: Update this README for new features
4. **Follow patterns**: Maintain consistency with existing code style

## Resources

- [WCAG 2.2 Guidelines](https://www.w3.org/WAI/WCAG22/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM Accessibility Resources](https://webaim.org/)
- [axe-core Documentation](https://github.com/dequelabs/axe-core)

---

**Built with accessibility in mind • WCAG 2.2 AA Compliant • Universal Design Principles**