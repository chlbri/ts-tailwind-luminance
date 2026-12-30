import { createFileRoute } from '@tanstack/react-router';

import { Swatches } from '../components/Swatches';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <>
      <h1>Tailwind luminance - oklch space</h1>
      <Swatches />
    </>
  );
}
