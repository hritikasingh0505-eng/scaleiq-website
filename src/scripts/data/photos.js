/* Photographs chosen for each section: free-to-use pictures from Unsplash, by picture number.
   SXPHOTO(name, width, height) gives the address of the picture, cropped to that size. */
window.SXPHOTO = (() => {
  const ID = {
    // case studies
    'udbhav-ai-innovation-ecosystem': '1504384308090-c894fdcc538d',                        // a large team working side by side
    'hvms-heavy-vehicle-management': '1741495515999-0567609a236e',                         // fleet of heavy trucks
    'ai-reservoir-modelling': '1744627049721-73c27008ad28',                                // engineers reviewing a model on screen
    'upstream-command-control-center': '1581087724694-14c17b0c17fc',                       // two specialists at a wall of screens
    'drilling-optimization-predictive-analytics': '1562237553-36ad661d6f2c',               // drilling rig at dusk
    'completion-string-design-optimization': '1764835746713-34a671e73569',                 // steel tubing
    'completion-tool-analytics-engineering': '1581092160562-40aa08e78837',                 // engineer working on part drawings
    'completion-tool-inventory-intelligence': '1711571603473-6119c6ede1ee',                // tools on a storage shelf
    'completion-tool-standardization-multi-well': '1648369000096-109763c11e8e',            // several wells in one field
    'digitizing-safety-observations-computer-vision': '1589935447067-5531094415d1',        // site cameras
    'digitizing-well-intervention-opportunity-management': '1581092446327-9b52bd1570c2',   // field engineer and planner over a site plan
    'well-intervention-performance-analytics': '1531132204304-242e7c5309f4',               // well valves
    'well-intervention-planning-unit-utilization': '1775606949060-02b4a0c08f52',           // vessels working beside a platform
    'predictive-safety-risk-analytics': '1516216628859-9bccecab13ca',                      // crew on a plant stairway
    'safety-card-digitization-oil-gas': '1759272548449-7b689a81c8fb',                      // two workers with a tablet
    'ai-driven-safety-intelligence-platform': '1705579609022-a7a2266b6226',                // worker in safety gear
    'ai-powered-risk-detection-hseq': '1748347084012-075796185d56',                        // inspector checking equipment
    // About
    about: '1572970388430-a7fff761e597',                                                   // offshore platform at sunrise
    // Home: Leadership, People & Culture
    leadership: '1744301062835-b5b8fd23251b', culture: '1705579610984-910ad33fe2db',
    // Home: What it means to be a ScaleIQ company
    keep: '1581091226825-a6a2a5aee158', reach: '1573164574572-cb89e39749b4', build: '1551434678-e076c223a692', peers: '1758518731706-be5d5230e5a5'
  };
  return (name, w = 1200, h = 800) => `https://images.unsplash.com/photo-${ID[name]}?w=${w}&h=${h}&fit=crop&crop=faces,entropy&q=75&auto=format`;
})();