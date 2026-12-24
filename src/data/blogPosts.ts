import reactCompilerImage from '../assets/images/blog/reactcompiler1.webp';
import bannerImage from '../assets/images/banner.webp';
import skiingImage from '../assets/images/skiing.webp';
import miseLandingImage from '../assets/images/projects/mise-landing.webp';
import frenchPressImage from '../assets/images/blog/frenchpress-calculator.webp';
import { BlogPost } from '../shared/types/types';

const blogPosts: BlogPost[] = [
  {
    slug: 'building-mise',
    img: miseLandingImage,
    tag: 'Engineering',
    title: 'Building Mise: Treating an LLM Like an Unreliable API',
    description:
      'Mise turns any dish name into a complete recipe. The interesting part is not the prompt but the boundary around the model: schemas, validation, retries, caching and rate limits.',
    markdownPath: '/blog/building-mise.md',
    authors: [{ name: 'Zach Brown', avatar: '/static/images/avatar/1.jpg' }],
    date: 'December 24 2026',
    media: [{ type: 'image', src: miseLandingImage, alt: 'Mise landing page' }],
  },
  {
    slug: 'french-press-calculator',
    img: frenchPressImage,
    tag: 'Engineering',
    title: 'The French Press Calculator: How a One-Line Formula Became a Full-Stack App',
    description:
      'A coffee ratio turned into my favorite place to build things properly: Angular signals and SSR, Spring Boot with Google sign-in, Flyway, and a flaky test worth learning from.',
    markdownPath: '/blog/french-press-calculator.md',
    authors: [{ name: 'Zach Brown', avatar: '/static/images/avatar/1.jpg' }],
    date: 'December 24 2026',
    media: [{ type: 'image', src: frenchPressImage, alt: 'French Press Calculator' }],
  },
  {
    slug: 'react-compiler',
    img: reactCompilerImage,
    tag: 'Engineering',
    title: 'The Future of the React Compiler',
    description:
      'The React Compiler is the shift that changes how we think about performance and how we structure day to day React work on a team. Here is how I have been thinking about it as a senior engineer.',
    markdownPath: '/blog/react-compiler.md',
    authors: [{ name: 'Zach Brown', avatar: '/static/images/avatar/1.jpg' }],
    date: 'July 9 2025',
    media: [
      {
        type: 'image',
        src: reactCompilerImage,
        alt: 'React Compiler Overview',
      },
    ],
  },
  {
    slug: 'engineering-leadership',
    img: bannerImage,
    tag: 'Leadership',
    title: 'Engineering Leadership: The Shift from Writing Code to Leading Systems',
    description:
      'Making the transition from individual contributor to technical lead is one of the most significant inflection points in a software engineering career. Here is what I wish I knew earlier.',
    markdownPath: '/blog/engineering-leadership.md',
    authors: [{ name: 'Zach Brown', avatar: '/static/images/avatar/1.jpg' }],
    date: 'March 9 2026',
    media: [
      {
        type: 'image',
        src: bannerImage,
        alt: 'Engineering leadership',
      },
    ],
  },
  {
    slug: 'gopro-ski-season',
    img: skiingImage,
    tag: 'Photography',
    title: 'GoPro Ski Season Compilation',
    description:
      'Some of my favorite shots from this ski season',
    markdownPath: '/blog/gopro-ski-season.md',
    authors: [{ name: 'Zach Brown', avatar: '/static/images/avatar/1.jpg' }],
    date: 'March 10 2026',
    media: [
      {
        type: 'youtube',
        src: 'https://www.youtube.com/watch?v=zB-bKCzcRvY',
      },
      {
        type: 'youtube',
        src: 'https://www.youtube.com/watch?v=fmZIYJMRGY0',
      },
    ],
  },
];

export default blogPosts;
