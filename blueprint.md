# Blueprint: AI News Summary Automation

## 1. Overview

This application will allow users to schedule and automate the process of fetching and summarizing news articles. It will provide a clean, modern interface for managing news sources and viewing the AI-generated summaries.

## 2. Core Features

*   **News Source Configuration:** Users can specify topics of interest.
*   **Scheduling:** Users can set a schedule (e.g., daily) for when the app should fetch and summarize new articles.
*   **Automated Summarization:** The application will automatically fetch articles from a news source and generate a concise summary.
*   **News Display:** A clean and readable interface to view the summarized articles, including the title, a short summary, and a link to the original source.
*   **Manual Refresh:** A button to manually trigger the news fetch and summarization process.

## 3. Design and Styling

*   **Layout:** A single-page application with a two-column layout. The left column will contain the scheduling and configuration controls, and the right column will display the news summaries.
*   **Component Library:** We will use **Material-UI (MUI)** for a professional and consistent look and feel.
*   **Color Palette:** A modern and energetic palette with a dark theme. Primary color for interactive elements and a neutral background.
*   **Typography:** Clear and readable fonts (e.g., Roboto from Google Fonts).
*   **Iconography:** Icons from Material-UI will be used to enhance usability.
*   **Visual Effects:** Subtle shadows and transitions to create a sense of depth and interactivity.

## 4. Implementation Plan

1.  **Setup & Dependencies:**
    *   Install `@mui/material`, `@emotion/react`, `@emotion/styled`, `@mui/icons-material`, and `date-fns`.
    *   Clean up the default `App.tsx` and `App.css`.

2.  **Global Styles:**
    *   Update `index.css` to import Google Fonts and set a base background color and font for the application.

3.  **`App.tsx` - Main Layout:**
    *   Create the main application layout using MUI's `Box` and `Grid` components.
    *   It will hold the state for the news articles and the schedule.

4.  **`components/Scheduler.tsx`:**
    *   This component will contain the UI for setting the news topic and the refresh schedule.
    *   It will include a `TextField` for the topic, `Select` for frequency, and a `Button` for manual refresh.

5.  **`components/NewsCard.tsx`:**
    *   A card component to display a single summarized news article.
    *   It will show the article's title, summary, source, and a link to the full article.

6.  **`services/newsService.ts`:**
    *   A service file to handle the logic for fetching news.
    *   It will use a free news API (like GNews) to get articles based on the user's topic.
    *   It will include a function to simulate AI summarization by truncating the article's description.

7.  **Automation Logic:**
    *   Implement `useEffect` hooks in `App.tsx` to set up an interval (`setInterval`) that automatically fetches news based on the user's selected schedule.

8.  **Error Handling & Linting:**
    *   After each step, run the linter and check the preview to ensure the application is stable and error-free.
