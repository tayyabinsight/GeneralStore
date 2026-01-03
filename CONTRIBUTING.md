# Contributing to POS & Inventory Management System

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and beginners
- Focus on constructive feedback
- Help maintain a positive environment

## How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- Clear, descriptive title
- Steps to reproduce the issue
- Expected behavior vs actual behavior
- Screenshots if applicable
- Your environment details (OS, Node version, etc.)

### Suggesting Features

Feature requests are welcome! Please:
- Check if the feature already exists or is planned
- Provide detailed description and use cases
- Explain why it would be useful

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the existing code style
   - Write clear commit messages
   - Add tests if applicable
   - Update documentation

4. **Test your changes**
   ```bash
   # Backend tests
   cd backend
   npm test

   # Frontend tests
   cd frontend
   npm test
   ```

5. **Submit the pull request**
   - Provide clear description of changes
   - Reference any related issues
   - Ensure all tests pass

## Development Setup

See the main README.md for detailed setup instructions.

## Code Style Guidelines

### JavaScript/React

- Use ES6+ features
- Use functional components with hooks in React
- Follow consistent naming conventions:
  - `camelCase` for variables and functions
  - `PascalCase` for components
  - `UPPER_CASE` for constants

### File Organization

```
backend/
  ├── config/         # Configuration files
  ├── middleware/     # Express middleware
  ├── routes/         # API route handlers
  └── database/       # Database schemas and migrations

frontend/
  ├── src/
  │   ├── components/ # Reusable components
  │   ├── pages/      # Page components
  │   ├── services/   # API services
  │   ├── store/      # State management
  │   └── config/     # Configuration
```

### Commit Messages

Follow conventional commits format:
```
type(scope): description

[optional body]
[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```
feat(billing): add barcode scanning support
fix(inventory): correct stock calculation bug
docs(readme): update installation instructions
```

## Testing

### Backend Testing

```bash
cd backend
npm test
```

### Frontend Testing

```bash
cd frontend
npm test
```

### Manual Testing Checklist

Before submitting a PR, test:
- [ ] Login/logout functionality
- [ ] Product CRUD operations
- [ ] Inventory management
- [ ] Order creation
- [ ] Barcode scanning
- [ ] Reports generation
- [ ] Responsive design on mobile/tablet

## Documentation

- Update README.md if adding new features
- Add JSDoc comments for complex functions
- Update API documentation for endpoint changes
- Include screenshots for UI changes

## Areas for Contribution

### High Priority
- [ ] Unit tests for backend routes
- [ ] Component tests for React components
- [ ] Mobile app version (React Native)
- [ ] Offline mode support
- [ ] Receipt printing functionality
- [ ] Multi-language support

### Medium Priority
- [ ] Advanced analytics dashboard
- [ ] Export to Excel/PDF improvements
- [ ] Bulk import/export of products
- [ ] Customer management module
- [ ] Supplier management
- [ ] Purchase order system

### Low Priority
- [ ] Dark mode
- [ ] Customizable themes
- [ ] Advanced search filters
- [ ] Product images/gallery
- [ ] Barcode label printing

## Questions?

Feel free to:
- Open an issue for questions
- Reach out to maintainers
- Check existing documentation

Thank you for contributing! 🎉
