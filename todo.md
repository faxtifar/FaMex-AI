# Famex - AI Model Testing Platform TODO

## Phase 1: Backend & Database
- [x] Database schema with all tables (users, chatSessions, messages, modelResponses, savedResponses, aiModels)
- [x] Database query helpers in server/db.ts
- [x] tRPC procedures for chat operations
- [x] tRPC procedures for model responses
- [x] tRPC procedures for saved responses library
- [x] tRPC procedures for AI models management
- [ ] Image upload to S3 integration
- [x] LLM integration for multi-model queries
- [ ] Vitest tests for all procedures

## Phase 2: Frontend Design & Layout
- [x] Elegant color palette and typography setup
- [x] Global styles and theme configuration
- [x] Landing page design
- [x] Navigation structure and routing
- [x] Responsive layout components
- [x] Dark/light theme support

## Phase 3: Chat Interface
- [x] Chat page layout with sidebar
- [ ] Model selector component
- [x] Message input with image upload
- [x] Message display with markdown support
- [ ] Real-time message streaming
- [x] Image preview in chat
- [x] Send message functionality
- [x] Loading states

## Phase 4: Response Comparison
- [ ] Split-view comparison layout
- [ ] Side-by-side response display
- [ ] Metadata display (time, tokens, model)
- [ ] Tab-based view option
- [ ] Copy-to-clipboard functionality
- [ ] Save-to-library buttons
- [ ] Visual feedback for saved responses

## Phase 5: Saved Library
- [ ] Library page with list/grid view
- [ ] Search functionality
- [ ] Tag-based filtering
- [ ] Rating display and editing
- [ ] Notes/annotations editing
- [ ] Delete from library
- [ ] Export functionality

## Phase 6: Chat History
- [ ] Sidebar with chat history list
- [ ] New chat creation
- [ ] Chat session switching
- [ ] Chat renaming
- [ ] Archive/delete functionality
- [ ] Chat search
- [ ] Session metadata display

## Phase 7: User Features
- [ ] User profile page
- [ ] User settings
- [ ] Logout functionality
- [ ] User statistics

## Phase 8: Testing & Optimization
- [ ] Vitest tests for chat operations
- [ ] Vitest tests for library operations
- [ ] Image upload testing
- [ ] Multi-model response handling
- [ ] Performance optimization
- [ ] Mobile responsiveness
- [ ] Cross-browser testing

## Phase 9: Final Polish & Deployment
- [ ] UI refinement and polish
- [ ] Bug fixes and edge cases
- [ ] Final testing
- [ ] Create checkpoint
- [ ] Deployment ready


## REDESIGN REQUIREMENTS (New)
- [x] Тёмный минималистичный дизайн (как Grok)
- [x] Боковая панель навигации с иконками
- [x] Убрать названия моделей из интерфейса
- [x] Добавить функцию поиска по истории
- [ ] Добавить функцию редактирования сообщений
- [ ] Добавить функцию удаления сообщений
- [ ] Добавить функцию экспорта чата
- [x] Добавить функцию шаринга ответов
- [ ] Добавить быстрые команды/промпты
- [ ] Добавить настройки пользователя
- [x] Добавить тему оформления (dark/light)
- [ ] Добавить функцию голосового ввода
- [x] Добавить функцию копирования кода
- [x] Добавить функцию регенерации ответа
- [x] Улучшить анимации и переходы
