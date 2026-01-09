<p align="center">
  <a href="" rel="noopener">
 <img width=auto height=200px src="https://avatars.githubusercontent.com/u/154098207?s=200&v=4" alt="Project logo"></a>
</p>

<h3 align="center">jello-organizations</h3>

<div align="center">

[![Status](https://img.shields.io/badge/status-active-success.svg)]()
[![License](https://img.shields.io/badge/license-ISC-blue.svg)](/LICENSE)

</div>

---

<p align="center"> Organizations directory application for the Shirly platform. Browse, search, and manage organizations, universities, and MSAs with interactive maps and advanced filtering.
    <br> 
</p>

## 📝 Table of Contents

- [About](#about)
- [Features](#features)
- [Getting Started](#getting_started)
- [Architecture](#architecture)
- [Project Structure](#project_structure)
- [Data Models](#data_models)
- [Authentication](#authentication)
- [Local Development](#local_dev)
- [Deployment](#deployment)
- [Built Using](#built_using)
- [Authors](#authors)
- [Acknowledgements](#acknowledgement)

## 🧐 About <a name="about"></a>

`jello-organizations` is a comprehensive directory application for browsing and managing organizations, universities, and Metropolitan Statistical Areas (MSAs). It provides users with powerful search capabilities, interactive maps, and detailed organization profiles. The application integrates with Algolia for fast search and Google Maps for location visualization.

## 🏗️ Architecture <a name="architecture"></a>

- **Vue 3 Composition API** with TypeScript
- **Pinia** for state management with persisted state
- **Algolia** for fast, faceted search
- **Google Maps** integration for location visualization
- **Firebase** for authentication and data storage
- **Vee-Validate** with Yup for form validation
- **Responsive design** optimized for mobile and desktop

## Features <a name="features"></a>

### Organization Directory
- **Search organizations** with Algolia-powered search
- **Filter by type** (SEC schools, sororities, civic orgs, etc.)
- **Conference filtering** for educational institutions
- **Advanced search** with multiple criteria

### Map Visualization
- **Interactive Google Maps** showing organization locations
- **Clustered markers** for better performance
- **Location-based filtering**
- **Map and list view** toggle

### Organization Details
- **Detailed organization profiles**
- **MSA (Metropolitan Statistical Area) information**
- **University affiliations**
- **Contact information**
- **Organization cards** with rich metadata

### User Features
- **Favorites** system for saving organizations
- **Export functionality** for organization data
- **Share organizations** with others
- **Command palette** for quick navigation

### Data Management
- **Create and edit** organizations
- **Bulk operations** support
- **Data validation** with Yup schemas
- **Form handling** with Vee-Validate

## 🏁 Getting Started <a name="getting_started"></a>

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project configured
- Algolia account with organizations index
- Google Maps API key

### Installation

```bash
npm install
```

### Environment Variables

Create `.env.development` and `.env.production` files:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_ALGOLIA_SEARCH_APP_ID=your-algolia-app-id
VITE_ALGOLIA_SEARCH_API_KEY=your-algolia-search-key
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
VITE_DESCOPE_PROJECT_ID=your-descope-project-id
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## 📁 Project Structure <a name="project_structure"></a>

```
jello-organizations/
├── src/
│   ├── components/
│   │   ├── detail/          # Organization detail components
│   │   ├── edit/            # Edit modal components
│   │   ├── map/             # Map visualization components
│   │   ├── search/          # Search and filter components
│   │   └── ui/              # Shared UI components
│   ├── composables/         # Vue composables
│   ├── config/              # Application configuration
│   ├── firebase/            # Firebase configuration
│   ├── router/              # Vue Router configuration
│   ├── schemas/             # Yup validation schemas
│   │   ├── msaSchema.ts
│   │   ├── organizationSchema.ts
│   │   └── universitySchema.ts
│   ├── services/            # Business logic services
│   │   ├── algolia-organizations.service.ts
│   │   └── export.service.ts
│   ├── store/               # Pinia stores
│   │   ├── organizations.store.ts
│   │   └── favorites.store.ts
│   ├── types/               # TypeScript types
│   │   ├── organization.ts
│   │   ├── msa.ts
│   │   └── university.ts
│   ├── views/               # Page components
│   │   └── MainView.vue
│   └── main.ts              # Application entry point
├── firebase.json            # Firebase configuration
└── package.json
```

## 📊 Data Models <a name="data_models"></a>

### Organization
- Basic information (name, type, description)
- Location data (address, coordinates)
- Contact information
- Affiliations (universities, MSAs)
- Metadata (created, updated timestamps)

### MSA (Metropolitan Statistical Area)
- Geographic boundaries
- Associated organizations
- Population data

### University
- Academic information
- Location data
- Associated organizations

All schemas are defined in `src/schemas/` with Yup validation.

## 🔐 Authentication <a name="authentication"></a>

The application uses Firebase Authentication with Descope integration for passwordless authentication. Users can:
- Browse organizations without authentication
- Save favorites (requires authentication)
- Create/edit organizations (requires appropriate permissions)

## 🚀 Deployment <a name="deployment"></a>

### Pre-deployment

```bash
npm run predeploy  # Builds the application
```

### Deploy to Firebase Hosting

```bash
npm run deploy
```

This will:
1. Build the application (`npm run build`)
2. Deploy to Firebase Hosting (`firebase deploy --only hosting:jello-organizations`)

## ⛏️ Built Using <a name = "built_using"></a>

- [Vue 3](https://vuejs.org/) – Progressive JavaScript framework
- [TypeScript](https://www.typescriptlang.org/) – Typed JavaScript
- [Vite](https://vitejs.dev/) – Next generation frontend tooling
- [Pinia](https://pinia.vuejs.org/) – State management
- [Tailwind CSS](https://tailwindcss.com/) – Utility-first CSS framework
- [Algolia](https://www.algolia.com/) – Search and discovery
- [Google Maps](https://developers.google.com/maps) – Maps and location services
- [Vee-Validate](https://vee-validate.logaretm.com/) – Form validation
- [Yup](https://github.com/jquense/yup) – Schema validation
- [Firebase](https://firebase.google.com/) – Backend infrastructure

## ✍️ Authors <a name = "authors"></a>

- [@stachelock](https://github.com/stachelock)

## 🎉 Acknowledgements <a name = "acknowledgement"></a>

- Thanks to the Vue.js and Firebase communities for excellent tooling and documentation.
- Thanks to contributors who help improve this project.

