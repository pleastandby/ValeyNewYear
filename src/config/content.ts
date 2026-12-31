/**
 * All personalised copy, keepsake photos, and audio settings live here.
 * Edit this file to customise the letter, signature, captions, or soundtrack.
 */

export const EXPERIENCE_CONTENT = {
  recipientName: 'Valey',
  recipientFullName: 'Valerie',
  signature: '— [Your Name]',
  customAudioUrl: '/audio/soundtrack.mp3', // Drop your own MP3 into public/audio/soundtrack.mp3

  arrival: {
    eyebrow: "New Year's Eve · A Little Universe",
    heading: 'Hey, Valey...',
    subheading: 'I made a little something for you.',
    cta: 'Come inside ✨',
  },

  world: {
    lead: 'Guess what tonight is?',
    reveal: 'A brand new year, Valey! ♡',
    hintDesktop: 'Move around gently · tap the little creatures · drag to peek',
    hintMobile: 'Tap the little creatures · gently swipe to look around',
    cta: 'Read your note',
  },

  message: {
    prompt: 'A little envelope floated over...',
    tapHint: 'Tap the wax seal to open',
    salutation: 'To my favourite Valey,',
    paragraphs: [
      'Another year, another little adventure around the sun.',
      'Before the clock strikes twelve, I just wanted to remind you how lovely it is to have you in my little corner of the universe.',
      'I hope this new year brings you countless reasons to smile, unexpected happiness, beautiful memories, and all the little things your heart wishes for.',
      'You deserve a year that feels as special as you are.',
    ],
    closing: 'Happy New Year, Valey! ♡',
    cta: 'Next: make a wish',
  },

  wish: {
    prompt: 'One little wish before midnight...',
    cta: 'Make a wish ✨',
    after: 'I hope it comes true.',
    nextCta: 'Wait, one more thing',
  },

  newyear: {
    lines: [
      'One more thing...',
      'While everyone is counting down to midnight...',
      'You get to step into another beautiful chapter.',
    ],
    midnightHeadline: 'Happy New Year, Valey! ♡',
    midnightSub: 'Here is to everything waiting ahead.',
    cta: 'Open the last surprise',
  },

  gift: {
    prompt: "Wait... there's one last thing.",
    tapHint: 'Tap the gift box to unwrap',
    paragraphs: [
      'Whatever this new year brings, I hope it gives you more reasons to laugh, more moments worth remembering, and more happiness than you expect.',
      'Stay wonderful, Valey.',
      "Here's to you, and all the beautiful things waiting ahead. ♡",
    ],
    epilogue: 'Made with a little extra love, just for you.',
    replayCta: 'Replay the universe',
  },

  /**
   * Optional keepsake photographs tucked gently inside the 3D world and final surprise.
   * Replace files in public/images/ to swap photos.
   */
  keepsakes: [
    {
      id: 'k1',
      src: '/images/valey-1.png',
      caption: 'Golden afternoon',
    },
    {
      id: 'k2',
      src: '/images/valey-2.png',
      caption: 'That laugh ♡',
    },
    {
      id: 'k3',
      src: '/images/valey-3.png',
      caption: 'Soft light',
    },
  ],
} as const;
