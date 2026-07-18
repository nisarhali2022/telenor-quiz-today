import Image from 'next/image';
import { createHomepageAnchorId } from '@/lib/homeAnchors'

export const STEPS_HEADING = 'Steps to Participate'

export const HOME_STEPS = [
  {
    key: 'install-app',
    num: 1,
    title: 'Install the My Telenor App',
    desc: 'Download from the Google Play Store or Apple App Store and log in with your Telenor number.',
    img: '/assets/install-my-telenor-app.webp',
  },
  {
    key: 'sign-in',
    num: 2,
    title: 'Log in with Your Telenor SIM',
    desc: 'Open the app and register with your Telenor number. The login process takes only a moment.',
    img: '/assets/login-with-telenor-sim.webp',
  },
  {
    key: 'open-quiz',
    num: 3,
    title: 'Open the Play & Win Section',
    desc: 'From the home screen, scroll down and tap the Telenor Play & Win or Test Your Skills section.',
    img: '/assets/open-play-win-section.webp',
  },
  {
    key: 'answer',
    num: 4,
    title: 'Answer Five Quiz Questions',
    desc: 'Read each of the 5 multiple-choice questions carefully and select the best answer.',
    img: null,
  },
  {
    key: 'reward',
    num: 5,
    title: 'Get Your Free Internet Reward',
    desc: 'Answer all five correctly and receive 150 MB of free internet credited directly to your Telenor account.',
    img: '/assets/answer-five-quiz-questions.webp',
  },
];

export default function StepsSection({ heading = STEPS_HEADING, steps = HOME_STEPS }) {
  return (
    <section id={createHomepageAnchorId(heading)} className="my-8">
      <h2 className="font-heading font-bold text-xl text-text-primary mb-6">
        {heading}
      </h2>
      <div className="space-y-6">
        {steps.map((step, index) => (
          <div key={step.key || step.num || step.title} className="flex gap-4 items-start">
            {(() => {
              const fallbackStep = HOME_STEPS.find((item) => item.key === step.key)
              const image = step.img || fallbackStep?.img

              return <>
            <span className="flex-shrink-0 w-9 h-9 rounded-full bg-accent text-white font-bold text-sm flex items-center justify-center">
              {step.num || index + 1}
            </span>
            <div className="flex-1">
              <h3 id={createHomepageAnchorId(step.title)} className="font-semibold text-text-primary mb-1">{step.title}</h3>
              {step.bodyHtml ? <div className="article-content text-text-secondary leading-relaxed" dangerouslySetInnerHTML={{ __html: step.bodyHtml }} /> : <p className="text-text-secondary leading-relaxed">{step.desc}</p>}
              {image && (
                <div className="mt-3 relative w-80 aspect-[2/3] rounded-lg overflow-hidden shadow-sm border border-border">
                  <Image
                    src={image}
                    alt={step.title}
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="500px"
                  />
                </div>
              )}
            </div>
              </>
            })()}
          </div>
        ))}
      </div>
    </section>
  );
}
