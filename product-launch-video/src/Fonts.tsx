import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

/**
 * Local font loading. The faces are declared with runtime-resolved public
 * URLs so the same bundle works in Studio, stills and Lambda-style renders.
 */
const FACES = `
@font-face {
  font-family: 'InterFilm';
  src: url('${staticFile('fonts/inter-var.woff2')}') format('woff2-variations');
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: 'InterFilm';
  src: url('${staticFile('fonts/inter-var-italic.woff2')}') format('woff2-variations');
  font-weight: 100 900;
  font-style: italic;
  font-display: block;
}
@font-face {
  font-family: 'InstrumentSerif';
  src: url('${staticFile('fonts/instrument-serif-italic.woff2')}') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: block;
}
`;

const REQUESTS = [
  '400 40px InterFilm',
  '600 40px InterFilm',
  '700 40px InterFilm',
  'italic 400 40px InterFilm',
  'italic 400 40px InstrumentSerif',
];

export const FontFaces: React.FC = () => {
  const [handle] = useState(() => delayRender('Loading film fonts'));

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    Promise.all(REQUESTS.map((request) => document.fonts.load(request)))
      .then(finish)
      .catch(finish);
  }, [handle]);

  return <style dangerouslySetInnerHTML={{ __html: FACES }} />;
};
