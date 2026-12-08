# TaskMaster - Personal Task Management Application

A modern, feature-rich desktop application designed to help users organize their daily tasks efficiently. Built with Electron and JavaScript, TaskMaster provides an intuitive interface for managing complex task hierarchies with subtasks, deadlines, and priority levels.

## Project Overview

TaskMaster was developed as a personal productivity tool to address the challenge of managing multiple tasks with varying complexities. The application demonstrates practical implementation of desktop software development principles, database management, and user interface design.

## Key Features

### Task Management
- **Create and Organize Tasks**: Add tasks with titles, descriptions, and detailed information
- **Subtask System**: Break down complex tasks into manageable subtasks with individual completion tracking
- **Priority Levels**: Categorize tasks as High, Medium, or Low priority with visual indicators
- **Due Date Tracking**: Set and monitor deadlines for timely task completion

### Viewing and Filtering
- **Multiple View Modes**: 
  - All Tasks: Complete overview of your task list
  - Today: Focus on immediate priorities
  - This Week: Plan your week ahead
  - This Month: Long-term planning perspective
- **Real-time Search**: Quickly find tasks by title or description
- **Smart Filtering**: Automatically organize tasks by completion status and due dates

### Progress Tracking
- **Live Statistics Dashboard**: 
  - Total tasks counter
  - Completed tasks tracker
  - Pending tasks overview
- **Visual Progress Indicators**: Color-coded priority levels and completion status
- **Subtask Progress**: Track completion percentage for tasks with subtasks

### User Experience
- **Modern, Dark-Themed UI**: Professional appearance with easy-on-the-eyes design
- **Responsive Design**: Smooth interactions and intuitive navigation
- **Persistent Data Storage**: All tasks saved locally in an embedded database
- **Quick Actions**: One-click task completion, editing, and deletion

## Technical Stack

### Frontend
- **HTML5**: Semantic markup for application structure
- **CSS3**: Modern styling with gradients, transitions, and responsive design
- **JavaScript (ES6+)**: Core application logic and interactivity

### Backend & Database
- **Electron**: Cross-platform desktop application framework
- **Node.js**: JavaScript runtime environment
- **sql.js**: Lightweight SQLite implementation for embedded database
- **File System (fs)**: Local data persistence

### Architecture
- **Simple two-file setup**: `main.js` creates the desktop window; `app.js` holds the interface logic and reads/writes the database file
- **Event-driven UI**: buttons, search and filters update the list straight away through event listeners
- **Local SQLite database**: tasks are stored with sql.js in a file on your computer, so the app works with no internet

## Installation & Setup

### Prerequisites
- Node.js (version 14.0 or higher)
- npm (Node Package Manager)
- Git (for cloning the repository)

### Installation Steps

1. **Clone the Repository**
```bash
   git clone https://github.com/yourusername/TaskMaster.git
   cd TaskMaster
```

2. **Install Dependencies**
```bash
   npm install
```

3. **Run the Application**
```bash
   npm start
```

### Building for Distribution
To create a distributable package:
```bash
npm run build
```

## Project Structure
```
TaskMaster/
├── main.js              # Electron main process
├── app.js               # Application logic and database operations
├── index.html           # UI structure
├── styles.css           # Styling and visual design
├── package.json         # Project dependencies and scripts
├── tasks.db             # SQLite database (auto-generated)
└── README.md            # Project documentation
```

## Usage Guide

### Creating a Task
1. Click the "New Task" button in the sidebar
2. Fill in the task details:
   - **Title**: Enter a descriptive task name (required)
   - **Description**: Add additional context or notes (optional)
   - **Due Date**: Select a deadline from the date picker
   - **Priority**: Choose High, Medium, or Low
3. Add subtasks by clicking "Add Subtask" (optional)
4. Click "Save Task" to create the task

### Managing Tasks
- **Complete**: Click the checkmark button to mark a task as complete
- **Edit**: Click the edit button to modify task details
- **Delete**: Click the delete button to remove a task
- **Subtasks**: Check individual subtasks as you complete them

### Organizing Your Workflow
- Use the view filters to focus on relevant tasks
- Utilize the search bar to quickly locate specific tasks
- Monitor your statistics to track productivity

## Learning Outcomes

This project was developed as a hands-on learning experience to master:

### Technical Skills
- Desktop application development using Electron
- Database design and SQL operations
- Asynchronous JavaScript programming
- DOM manipulation and event handling
- File I/O operations

### Software Engineering Principles
- Project structure and organization
- Version control with Git
- Debugging and problem-solving
- User interface design principles
- Code documentation

### Problem-Solving Experience
- Handling native module compilation issues
- Database initialization and migration
- State management in JavaScript applications
- Cross-platform compatibility considerations

## Future Enhancements

Potential features for future development:
- Task categories and tags
- Calendar integration
- Recurring tasks
- Task notes and attachments
- Export functionality (PDF, CSV)
- Cloud synchronization
- Mobile companion app
- Customizable themes
- Keyboard shortcuts
- Task templates

## Known Issues

None currently reported.

## Contributing

This is a personal learning project, but suggestions and feedback are welcome. Feel free to open an issue or submit a pull request.

## Acknowledgments

- Electron community for comprehensive documentation
- Stack Overflow community for troubleshooting assistance
- Open source contributors who make learning accessible

---

Built as a learning journey into desktop application development.

## License

This project is licensed under the [MIT License](LICENSE).
