/* Adela Holdings: case studies for the Capabilities archive.

   This list is deliberately empty. Add an entry only for work Adela Holdings has actually completed
   and has permission to publish. The page shows an honest empty state until then.

   Illustrative media (the generated photographs and films used across the site) is listed in
   assets/media/manifest.js with status 'illustrative'. Real project media belongs here, marked
   authenticity: 'verified'. Entries render without any change to the page's layout or animation.

   @typedef {Object} ProjectMedia
   @property {string}  src             Path under assets/media/ (or a full URL)
   @property {string}  [mobile]        Smaller file for phones
   @property {string}  [poster]        Still for a video: use its first frame so nothing flashes
   @property {number}  [width]         Intrinsic size, to prevent layout shift
   @property {number}  [height]
   @property {string}  alt             What the picture shows
   @property {string}  [caption]       Caption shown with it
   @property {string}  [focal]         Focal point for cropping, e.g. "50% 40%"
   @property {'verified'|'illustrative'} authenticity   'verified' only for genuine, approved project media

   @typedef {Object} CaseStudy
   @property {string}   id                URL-safe id, used as capabilities/#<id>
   @property {string}   title             Project title as the client would recognise it
   @property {'investment'|'agricultural-supply'|'engineering-contracting'|'it-consultancy'} sector
   @property {string}   [client]          Client name, only with the client's permission
   @property {string}   location          Town or county
   @property {string}   date              Completion date, e.g. "2025-08"
   @property {string[]} scope             What Adela did, one line each
   @property {string}   description       Two or three plain sentences
   @property {string[]} verifiedOutcomes  Results the client has confirmed; leave empty rather than estimate
   @property {ProjectMedia[]} images      Real project photographs
   @property {ProjectMedia[]} videos      Optional real project films
   @property {'draft'|'approved'|'published'} publicationStatus   Only 'published' entries are shown
   @property {'verified'} mediaAuthenticity   Case studies carry verified media only

   Example shape (not real data, do not publish):
   {
     id: '', title: '', sector: 'engineering-contracting', client: '', location: '', date: '',
     scope: [], description: '', verifiedOutcomes: [], images: [], videos: [],
     publicationStatus: 'draft', mediaAuthenticity: 'verified'
   }
*/
export const CASE_STUDIES = [];

/** Only entries that are published and carry verified media ever reach the page. */
export const publishedCaseStudies = () => CASE_STUDIES.filter(c => c.publicationStatus === 'published' && c.mediaAuthenticity === 'verified');
