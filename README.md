# 🧠 ADHD Task Manager

A beautiful, ADHD-friendly task manager built with Next.js, TypeScript, and Firebase. Designed with focus, clarity, and accessibility in mind.

![ADHD Task Manager](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-14+-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue)
![Firebase](https://img.shields.io/badge/Firebase-10+-orange)

## ✨ Features

### 🎯 ADHD-Focused Design
- **Low-friction UX**: Minimal clicks, large tap targets, clear visual hierarchy
- **Focus Timer**: 25-minute Pomodoro sessions with gentle sound notifications
- **Progress Visualization**: Beautiful progress rings and streak tracking
- **Next Best Task**: Smart suggestions based on priority and due dates
- **Quick Add**: Instant task creation with keyboard shortcuts

### 🎨 Premium Design
- **Glassmorphism UI**: Modern glass-blur effects and elegant typography
- **Smooth Animations**: Framer Motion micro-interactions (respects reduced motion)
- **High Contrast**: WCAG AA compliant color schemes
- **Responsive**: Works beautifully on desktop, tablet, and mobile

### 🔧 Technical Features
- **Real-time Sync**: Firebase Firestore for instant updates across devices
- **Offline Support**: PWA with service worker for offline functionality
- **Drag & Drop**: Intuitive task management with react-beautiful-dnd
- **Type Safety**: Full TypeScript coverage with Zod validation
- **Performance**: Optimized with Next.js 14+ App Router

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase project

### 1. Clone and Install
```bash
git clone https://github.com/poppysmica/adhd_task_manager.git
cd adhd_task_manager
npm install
```

### 2. Firebase Setup

1. Create a new Firebase project at [console.firebase.google.com](https://console.firebase.google.com)

2. Enable Authentication:
   - Go to Authentication → Sign-in method
   - Enable "Email/Password" provider

3. Create Firestore Database:
   - Go to Firestore Database → Create database
   - Start in production mode
   - Choose your region

4. Get your Firebase config:
   - Go to Project Settings → General → Your apps
   - Add a web app and copy the config

5. Set up Firestore Security Rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Tasks are private to each user
    match /tasks/{taskId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    // Focus sessions are private to each user
    match /focusSessions/{sessionId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### 3. Environment Variables

Copy the example environment file:
```bash
cp env.example .env.local
```

Fill in your Firebase configuration in `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🌐 Deployment to Vercel

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Deploy
```bash
vercel
```

### 3. Set Environment Variables
In your Vercel dashboard:
1. Go to your project → Settings → Environment Variables
2. Add all the Firebase config variables from your `.env.local`
3. Set `NEXT_PUBLIC_APP_URL` to your Vercel domain

### 4. Configure Firebase for Production
Add your Vercel domain to Firebase:
1. Go to Firebase Console → Authentication → Settings
2. Add your Vercel domain to "Authorized domains"

## 📱 PWA Installation

The app works as a Progressive Web App:
- **Desktop**: Look for the install button in your browser's address bar
- **Mobile**: Use "Add to Home Screen" from your browser menu
- **Features**: Works offline, push notifications (coming soon)

## 🎮 Usage Guide

### Getting Started
1. **Sign Up**: Create an account with email/password
2. **Add Tasks**: Use the quick-add bar at the top
3. **Organize**: Drag tasks between To Do, In Progress, and Done
4. **Focus**: Start a focus session for deep work
5. **Filter**: Use the sidebar to find specific tasks

### Task Management
- **Quick Add**: Type and press Enter for instant task creation
- **Priorities**: Set low/med/high/urgent priorities with color coding
- **Due Dates**: Add due dates with quick buttons (Today, Tomorrow, etc.)
- **Tags**: Organize with custom tags
- **Time Estimates**: Add time estimates for better planning

### Focus Features
- **Focus Timer**: 15/25/45/60 minute sessions with completion tracking
- **Streak Counter**: Build daily focus habits
- **Next Best Task**: AI-powered suggestions based on priority and deadlines
- **Progress Ring**: Visual progress for today's tasks

### Filters & Search
- **Text Search**: Search task titles, descriptions, and tags
- **Priority Filter**: Show only specific priority levels
- **Status Filter**: Filter by To Do, In Progress, or Done
- **Due Date Filter**: View Today, This Week, or Overdue tasks
- **Tag Filter**: Filter by specific tags

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Backend**: Firebase Authentication + Firestore
- **State Management**: React hooks + Firebase real-time listeners
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod validation
- **Drag & Drop**: react-beautiful-dnd
- **PWA**: next-pwa with custom service worker

### Project Structure
```
├── app/                    # Next.js App Router pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page (redirects)
│   ├── auth/              # Authentication pages
│   └── app/               # Main application
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── TaskCard.tsx      # Individual task component
│   ├── QuickAdd.tsx      # Quick task creation
│   ├── FocusTimer.tsx    # Pomodoro timer
│   └── ...
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions and services
├── types/                # TypeScript type definitions
└── public/               # Static assets and PWA files
```

## 🧪 Testing

### Unit Tests
```bash
npm run test
```

### E2E Tests
```bash
npm run test:e2e
```

## 🎨 Customization

### Design Tokens
Edit `tailwind.config.js` to customize:
- Colors (priority, status, glass effects)
- Typography (fonts, sizes)
- Animations (durations, easings)
- Spacing and sizing

### Features
The app is built modularly. You can easily:
- Add new task fields
- Create custom filters
- Implement new focus timer durations
- Add gamification features

## 🔒 Security

- **Authentication**: Firebase Auth with email/password
- **Database Rules**: Strict Firestore security rules
- **Client-Side**: No sensitive data stored in localStorage
- **HTTPS**: Enforced in production
- **Environment Variables**: Sensitive config properly managed

## 🚧 Roadmap

- [ ] Task Templates
- [ ] Team Collaboration
- [ ] Calendar Integration
- [ ] Email Reminders
- [ ] Dark/Light Theme Toggle
- [ ] Import/Export
- [ ] Advanced Analytics
- [ ] Mobile App (React Native)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **ADHD Community**: For feedback on accessibility and UX
- **Next.js Team**: For the amazing framework
- **Firebase Team**: For the backend infrastructure
- **Framer**: For beautiful animations
- **Tailwind CSS**: For the utility-first CSS framework

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/poppysmica/adhd_task_manager/issues)
- **Discussions**: [GitHub Discussions](https://github.com/poppysmica/adhd_task_manager/discussions)
- **Email**: support@adhdtaskmanager.com

---

Built with ❤️ for the ADHD community by [Your Name](https://github.com/poppysmica)

**Made with accessibility and focus in mind** 🧠✨
