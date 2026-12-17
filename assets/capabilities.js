/* Adela Holdings: case studies for the Capabilities archive.

   This list is deliberately empty. Add an entry only for work Adela Holdings has actually completed
   and has permission to publish. The page shows an honest empty state until then.

   @typedef {Object} CaseStudy
   @property {string}   id                URL-safe id, used as capabilities/#<id>
   @property {string}   title             Project title as the client would recognise it
   @property {'investment'|'agricultural-supply'|'engineering-contracting'|'it-consultancy'} sector
   @property {string}   client            Client name, only with the client's permission
   @property {string}   location          Town or county
   @property {string}   date              Completion date, e.g. "2025-08"
   @property {string[]} scope             What Adela did, one line each
   @property {string}   description       Two or three plain sentences
   @property {string[]} verifiedOutcomes  Results the client has confirmed; leave empty rather than estimate
   @property {{src:string, alt:string}[]} images   Paths under assets/media/, real project photographs
   @property {{src:string, poster:string, alt:string}[]} videos   Optional; MP4 under assets/media/v/

   Example shape (not real data, do not publish):
   {
     id: '', title: '', sector: 'engineering-contracting', client: '', location: '', date: '',
     scope: [], description: '', verifiedOutcomes: [], images: [], videos: []
   }
*/
export const CASE_STUDIES = [];
