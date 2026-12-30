/* Pictures for each section. Case studies use our own drawings in img/cases; the rest are free-to-use photos from Unsplash, by picture number.
   SXPHOTO(name, width, height) gives the address of the picture, cropped to that size. */
window.SXPHOTO = (() => {
  const ID = {
    // About
    // Home: What it means to be a ScaleIQ company
    keep: '1581091226825-a6a2a5aee158', reach: '1573164574572-cb89e39749b4', build: '1551434678-e076c223a692', peers: '1758518731706-be5d5230e5a5'
  };
  return (name, w = 1200, h = 800) => ID[name] ? `https://images.unsplash.com/photo-${ID[name]}?w=${w}&h=${h}&fit=crop&crop=faces,entropy&q=75&auto=format` : '/img/cases/' + name + '.webp';
})();