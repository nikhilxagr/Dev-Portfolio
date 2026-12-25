export const getPageAIContext = (pathname = '/') => {
  const path = String(pathname || '/').toLowerCase();

  if (path === '/') {
    return {
      pillLabel: 'Ask about my work',
      panelHeading: 'Ask about Nikhil’s work',
      modalHeadline: 'What would you like to know about Nikhil’s work?',
      inputPlaceholder: 'Ask about a project or skill',
    };
  }
  if (path.startsWith('/about')) {
    return {
      pillLabel: 'Ask about my background',
      panelHeading: 'Ask about Nikhil’s background',
      modalHeadline: 'What would you like to know about Nikhil’s background?',
      inputPlaceholder: 'Ask about education, workflow, or goals',
    };
  }
  if (path === '/projects') {
    return {
      pillLabel: 'Ask about projects',
      panelHeading: 'Ask about Nikhil’s projects',
      modalHeadline: 'What would you like to know about Nikhil’s projects?',
      inputPlaceholder: 'Ask about architecture, stack, or demos',
    };
  }
  if (path.startsWith('/projects/')) {
    return {
      pillLabel: 'Ask about this project',
      panelHeading: 'Ask about this project',
      modalHeadline: 'What would you like to know about this project?',
      inputPlaceholder: 'Ask about features, stack, or architecture',
    };
  }
  if (path.startsWith('/journey')) {
    return {
      pillLabel: 'Ask about my journey',
      panelHeading: 'Ask about Nikhil’s journey',
      modalHeadline: 'What would you like to know about Nikhil’s journey?',
      inputPlaceholder: 'Ask about hackathons, labs, or milestones',
    };
  }
  if (path === '/blog') {
    return {
      pillLabel: 'Ask about blogs',
      panelHeading: 'Ask about technical blogs',
      modalHeadline: 'What would you like to know about Nikhil’s writing?',
      inputPlaceholder: 'Ask about system design or security notes',
    };
  }
  if (path.startsWith('/blog/')) {
    return {
      pillLabel: 'Ask about this article',
      panelHeading: 'Ask about this article',
      modalHeadline: 'What would you like to know about this article?',
      inputPlaceholder: 'Ask a question about this technical note',
    };
  }
  if (path.startsWith('/skills')) {
    return {
      pillLabel: 'Ask about my skills',
      panelHeading: 'Ask about Nikhil’s tech stack',
      modalHeadline: 'What would you like to know about Nikhil’s stack?',
      inputPlaceholder: 'Ask about MERN, Python, or AppSec skills',
    };
  }
  if (path.startsWith('/services')) {
    return {
      pillLabel: 'Ask about services',
      panelHeading: 'Ask about freelance & services',
      modalHeadline: 'What would you like to know about Nikhil’s services?',
      inputPlaceholder: 'Ask about project scope, stack, or timing',
    };
  }
  if (path.startsWith('/support')) {
    return {
      pillLabel: 'Ask about supporting',
      panelHeading: 'Ask about supporting Nikhil',
      modalHeadline: 'What would you like to know about supporting Nikhil?',
      inputPlaceholder: 'Ask about sponsorship or support details',
    };
  }
  if (path.startsWith('/contact')) {
    return {
      pillLabel: 'Ask about working together',
      panelHeading: 'Ask about availability & hiring',
      modalHeadline: 'What would you like to know about working together?',
      inputPlaceholder: 'Ask about internships, roles, or freelance',
    };
  }

  return {
    pillLabel: 'Ask about my work',
    panelHeading: 'Ask about Nikhil’s work',
    modalHeadline: 'What would you like to know about Nikhil’s work?',
    inputPlaceholder: 'Ask about a project or skill',
  };
};
