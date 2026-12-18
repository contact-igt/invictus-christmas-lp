import type { Metadata } from 'next';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles.css';

export const metadata: Metadata = { title: 'Invictus Global Tech', robots: {index:false, follow:true} };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
