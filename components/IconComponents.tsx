
import React from 'react';

export const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
    <path d="M12 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-4c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
  </svg>
);


export const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l-3.75 3.75M12 9.75l3.75 3.75M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM21 21H3" />
  </svg>
);

export const MicIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5a6 6 0 00-12 0v1.5a6 6 0 006 6zM12 18.75a6 6 0 00-6-6v-1.5a6 6 0 0012 0v1.5a6 6 0 00-6 6zM12 18.75v3.75m0-11.25v-1.5m0 0a3 3 0 013 3m-3-3a3 3 0 00-3 3" />
    </svg>
);

export const EndCallIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path d="M12 9c-1.6 0-3.15.25-4.62.72v3.1c0 .34-.02.67-.05.99H12c3.41 0 6.16-2.43 6.9-5.61l-2.02-.5c-.63 2.22-2.65 3.86-5.03 4.12V9zm-4.62 5.12c-.44.28-.84.6-1.2.95l1.64 1.64c.22-.2.46-.38.7-.56l-1.12-2.03zM3.53 3.53a.996.996 0 000 1.41l1.64 1.64c-.35.36-.67.76-1.01 1.2L6.2 9.42c-.12.31-.22.63-.3.97L3.19 7.67c-.23.63-.42 1.28-.56 1.95L5 12h1.46c-.25 1.13-.19 2.3.17 3.39l-1.87 1.87A9.94 9.94 0 0012 22a9.92 9.92 0 007.87-4.13l1.6 1.6a.996.996 0 101.41-1.41L4.94 3.53a.996.996 0 00-1.41 0z" />
    </svg>
);

export const WifiIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.288 15.038a5.25 5.25 0 017.424 0M5.136 11.886a9.75 9.75 0 0113.728 0M2 8.734a14.25 14.25 0 0120 0" />
    </svg>
);
