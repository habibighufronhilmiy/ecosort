import { MotionProvider } from '@/components/ui/motion-primitives';
import { ToastProvider } from '@/components/ui/toast';
import { AnonAuthBootstrap } from '@/components/layout/anon-auth-bootstrap';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Footer } from '@/components/layout/footer';
import { TopNav } from '@/components/layout/top-nav';
import { UiSoundListener } from '@/components/layout/ui-sound-listener';

/** Shared shell for all public EcoSort pages with navigation and toast feedback. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <ToastProvider>
        <AnonAuthBootstrap />
        <UiSoundListener />
        <TopNav />
        <main className="flex-1">{children}</main>
        <Footer />
        <BottomNav />
      </ToastProvider>
    </MotionProvider>
  );
}
