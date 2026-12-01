/* ============================================================================
   OpenPID site configuration: the only file you need to edit to make the site yours.
   Leave a link as '' (empty) and it is simply not shown anywhere on the site.
   ============================================================================ */

export interface SiteConfig {
  site: {
    name: string;
    tagline: string;
    /** Source repository, shown in the header, footer and home page when set. */
    repo: string;
    /** Public address of the deployed site. */
    liveUrl: string;
  };
  author: {
    name: string;
    role: string;
    bio: string;
    github: string;
    linkedin: string;
    website: string;
    email: string;
  };
  /**
   * Optional live AI answers for the assistant: point this at YOUR OWN server endpoint that calls an AI provider.
   * Never put an API key here: everything in this file is shipped to every visitor's browser.
   */
  mentorEndpoint: string | null;
  serverProviderName: string;
}

export const config: SiteConfig = {
  site: {
    name: 'OpenPID',
    tagline: 'An open toolkit and reference for piping and instrumentation diagrams',
    repo: 'https://github.com/soosig/openpid',
    liveUrl: 'https://soosig.github.io/openpid/',
  },
  author: {
    name: 'Talha Taimur Sahibzada',
    role: 'Chemical engineer',
    bio: 'Chemical engineering graduate of GIK Institute with experience across the oil and gas industry and data analytics, working towards process systems engineering. OpenPID began as a way to put the knowledge engineers usually pick up on the job, from tags and symbols to the lessons behind design reviews, into one open, well-sourced place.',
    github: '', // e.g. 'https://github.com/your-username'
    linkedin: '', // e.g. 'https://www.linkedin.com/in/your-profile'
    website: '', // e.g. 'https://your-site.com'
    email: '', // e.g. 'you@example.com'
  },
  mentorEndpoint: null,
  serverProviderName: 'our AI service',
};
