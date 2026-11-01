import { HomePage } from '@/app/(site)/HomePage';

export const revalidate = 3600;

export default function Home() {
  return <HomePage />;
}
