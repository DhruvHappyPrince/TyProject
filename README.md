# AgileWise: Scrum Project Management Tool

This is a Next.js-based project management tool designed for Scrum teams. It features AI-powered SRS extraction, timeline prediction, a real-time Kanban board, backlog management, and team collaboration tools.

## Prerequisites

- **Node.js**: Version 18.0.0 or higher.
- **npm**: Usually comes with Node.js.

## Getting Started

### 1. Install Dependencies

Run the following command in the root directory to install all necessary packages:

```bash
npm install
```

### 2. Configure Environment Variables

Create a file named `.env` in the root directory (if it doesn't already exist) and add your Google AI API key. This is required for the GenAI features like SRS extraction and timeline prediction.

```env
GOOGLE_GENAI_API_KEY=your_api_key_here
```

*Note: You can obtain an API key from the [Google AI Studio](https://aistudio.google.com/).*

### 3. Run the Development Server

Start the local development server:

```bash
npm run dev
```

The application will be available at [http://localhost:9002](http://localhost:9002).

## Available Scripts

- `npm run dev`: Starts the Next.js development server on port 9002.
- `npm run build`: Builds the application for production.
- `npm run start`: Starts the production server.
- `npm run genkit:dev`: Starts the Genkit development UI for testing AI flows.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI & ShadCN
- **AI**: Genkit with Google Gemini
- **Icons**: Lucide React
