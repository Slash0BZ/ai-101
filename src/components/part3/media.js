/** Pictures and sound clips of Part 3, by file name. */
const files = import.meta.glob('../../data/part3/media/*', { eager: true, query: '?url', import: 'default' });
export const media = (name) => {
  const url = files[`../../data/part3/media/${name}`];
  if (!url) throw new Error(`No file src/data/part3/media/${name}`);
  return url;
};
