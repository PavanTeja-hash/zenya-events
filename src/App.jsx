import { MotionConfig } from 'framer-motion';
import { BookingProvider } from './context/BookingContext';
import { CursorProvider } from './context/CursorContext';
import useSmoothScroll from './hooks/useSmoothScroll';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Intro from './components/Intro';
import Walkthrough3D from './components/Walkthrough3D';
import Spaces from './components/Spaces';
import ThemeStudio from './components/ThemeStudio';
import Lookbook from './components/Lookbook';
import GoodToKnow from './components/GoodToKnow';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import WalkthroughDrawer from './components/WalkthroughDrawer';
import CursorPill from './components/CursorPill';

/** Zenya Events & Spaces: page composition. */
export default function App() {
  useSmoothScroll();
  return (
    <MotionConfig reducedMotion="user">
      <BookingProvider>
        <CursorProvider>
          <Loader />
          <div className="grain relative">
            <a href="#spaces" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-alabaster">Skip to content</a>
            <Navbar />
            <main>
              <Hero />
              <Marquee />
              <Intro />
              <Walkthrough3D />
              <Spaces />
              <ThemeStudio />
              <Lookbook />
              <GoodToKnow />
              <FAQ />
            </main>
            <Footer />
            <WalkthroughDrawer />
            <CursorPill />
          </div>
        </CursorProvider>
      </BookingProvider>
    </MotionConfig>
  );
}
