import { lazy } from 'react';
import { Hero } from '@/components/sections/Hero';
import { TrustIndicators } from '@/components/sections/TrustIndicators';
import { ProofStrip } from '@/components/sections/ProofStrip';
import { LazySection } from '@/components/ui/LazySection';

// Below-the-fold sections: separate chunks, loaded as they approach the viewport (LazySection).
const About = lazy(() => import('@/components/sections/About').then((m) => ({ default: m.About })));
const AiTutorDemo = lazy(() => import('@/components/sections/AiTutorDemo').then((m) => ({ default: m.AiTutorDemo })));
const SyllabusExplorer = lazy(() => import('@/components/sections/SyllabusExplorer').then((m) => ({ default: m.SyllabusExplorer })));
const PathwayFinder = lazy(() => import('@/components/sections/PathwayFinder').then((m) => ({ default: m.PathwayFinder })));
const MayJune2027Campaign = lazy(() => import('@/components/sections/MayJune2027Campaign').then((m) => ({ default: m.MayJune2027Campaign })));
const LearningEcosystem = lazy(() => import('@/components/sections/LearningEcosystem').then((m) => ({ default: m.LearningEcosystem })));
const Faculty = lazy(() => import('@/components/sections/Faculty').then((m) => ({ default: m.Faculty })));
const ParentDashboard = lazy(() => import('@/components/sections/ParentDashboard').then((m) => ({ default: m.ParentDashboard })));
const HowToJoin = lazy(() => import('@/components/sections/HowToJoin').then((m) => ({ default: m.HowToJoin })));
const FeesTimetable = lazy(() => import('@/components/sections/FeesTimetable').then((m) => ({ default: m.FeesTimetable })));
const Register = lazy(() => import('@/components/sections/Register').then((m) => ({ default: m.Register })));
const Testimonials = lazy(() => import('@/components/sections/Testimonials').then((m) => ({ default: m.Testimonials })));
const AiTutorBand = lazy(() => import('@/components/sections/AiTutorBand').then((m) => ({ default: m.AiTutorBand })));
const AdmissionsCTA = lazy(() => import('@/components/sections/AdmissionsCTA').then((m) => ({ default: m.AdmissionsCTA })));

/** Reserved heights [below lg, lg+] in px, measured from the rendered sections. */
const H = {
  About: [1573, 1257] as [number, number],
  AiTutorDemo: [903, 672] as [number, number],
  SyllabusExplorer: [2960, 1725] as [number, number],
  PathwayFinder: [957, 869] as [number, number],
  MayJune2027Campaign: [811, 699] as [number, number],
  LearningEcosystem: [1109, 881] as [number, number],
  Faculty: [1734, 1535] as [number, number],
  ParentDashboard: [1662, 1085] as [number, number],
  HowToJoin: [1882, 983] as [number, number],
  FeesTimetable: [1139, 872] as [number, number],
  Register: [1685, 1334] as [number, number],
  Testimonials: [0, 0] as [number, number],
  AiTutorBand: [522, 401] as [number, number],
  AdmissionsCTA: [703, 576] as [number, number],
};

export function HomePage() {
  return (
    <>
      <Hero />
      <TrustIndicators />
      <ProofStrip />
      <LazySection component={About} height={H.About} />
      <LazySection component={AiTutorDemo} height={H.AiTutorDemo} />
      <LazySection component={SyllabusExplorer} height={H.SyllabusExplorer} />
      <LazySection component={PathwayFinder} height={H.PathwayFinder} />
      <LazySection component={MayJune2027Campaign} height={H.MayJune2027Campaign} />
      <LazySection component={LearningEcosystem} height={H.LearningEcosystem} />
      <LazySection component={Faculty} height={H.Faculty} cv={false} />
      <LazySection component={ParentDashboard} height={H.ParentDashboard} />
      <LazySection component={HowToJoin} height={H.HowToJoin} />
      <LazySection component={FeesTimetable} height={H.FeesTimetable} />
      <LazySection component={Register} height={H.Register} />
      <LazySection component={Testimonials} height={H.Testimonials} />
      <LazySection component={AiTutorBand} height={H.AiTutorBand} />
      <LazySection component={AdmissionsCTA} height={H.AdmissionsCTA} />
    </>
  );
}
