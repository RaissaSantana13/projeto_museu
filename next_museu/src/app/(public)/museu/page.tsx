import { permanentRedirect } from 'next/navigation';

export default function LegacyMuseumPage() {
  permanentRedirect('/');
}
