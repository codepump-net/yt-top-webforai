// cheerio-select 2 and css-select 5 expect the isTag re-export removed in domutils 4.
export * from 'domutils-current';
export { isTag } from 'domhandler';
