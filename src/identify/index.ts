/* The symbol identifier's processing, loaded only on the identifier page. Also exposed as A.identify for the
   browser console and the end-to-end tests. */
import { engine } from '../engine/index.ts';
import * as image from './image.ts';
import * as match from './match.ts';
import { buildShapeFile, loadTemplates } from './templates.ts';
import { parseTag, readTag } from './ocr.ts';

export { image, match, loadTemplates, readTag, parseTag };
(engine as unknown as Record<string, unknown>).identify = { ...image, ...match, loadTemplates, buildShapeFile, readTag, parseTag };
