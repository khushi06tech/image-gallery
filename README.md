# Image Gallery

A responsive image gallery built with Next.js where users can browse, search and filter images.

**Live demo:** https://image-gallery-three-flame.vercel.app/

## Features

- Responsive grid layout (1 column on phones, up to 4 on large screens)
- Search images by name (case-insensitive)
- Category filters: All, Nature, Technology, People, Architecture
- Search and category filters work together
- Click an image to open a larger preview (modal)
- Close the modal with the ✕ button, the Esc key, or by clicking outside it
- Friendly "No images found" message when nothing matches

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- React Hooks (useState, useEffect)
- Static image data (images stored in public/images)

## Project Structure

    app/
      layout.tsx          Page wrapper and tab title
      page.tsx            Home page, holds all state and filtering logic
    components/
      SearchBar.tsx       Search input
      CategoryFilter.tsx  Category buttons
      ImageGrid.tsx       Responsive grid
      ImageCard.tsx       One image tile
      ImageModal.tsx      Large preview popup
    data/
      images.ts           Static list of images
    types/
      image.ts            TypeScript types (ImageItem, Category)
    public/images/        Image files

## How It Works

The home page (app/page.tsx) keeps three pieces of state with useState: the search text, the selected category and the currently opened image. It filters the static image list by name and category, then passes the result to the grid. State flows down to the components as props, and events (typing, clicking) flow back up through callback functions.

## Run Locally

    git clone https://github.com/khushi06tech/image-gallery.git
    cd image-gallery
    npm install
    npm run dev

Then open http://localhost:3000 in your browser.

## Deployment

Deployed on Vercel. Every push to the main branch redeploys the site automatically.
