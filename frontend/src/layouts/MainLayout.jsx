import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BookishBackground from '../components/BookishBackground';

export default function MainLayout() {
  return (
    <div className="relative min-h-screen flex flex-col bg-paper-100 dark:bg-night-900 text-ink-900 dark:text-night-100 selection:bg-amber-100 dark:selection:bg-amber-950 selection:text-amber-900 dark:selection:text-amber-200 overflow-x-hidden transition-colors duration-200">
      {/* Subtle literary & bookish background theme layer */}
      <BookishBackground />

      {/* Main page content positioned cleanly above the background */}
      <div className="relative z-10 flex flex-col flex-1">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
