/**
 * create edit language file link
 */

export default (lang) =>
  'https://github.com/bird88Code/birdShell/issues/new?title=' + encodeURIComponent('Translation feedback (' + lang + ')')
