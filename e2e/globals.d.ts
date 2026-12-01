/* The engine kernel is exposed as window.A for the browser console and these tests. Code passed to
   page.evaluate runs in the page, where A is a global. */
declare const A: any;
