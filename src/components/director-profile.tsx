import { institution } from "@/content/site-content";

export function DirectorProfile() {
  return (
    <div className="director-profile">
      <div
        className="director-photo-placeholder"
        role="img"
        aria-label="Professional photograph to be supplied"
      >
        <span>Professional photograph to be supplied</span>
      </div>
      <div className="director-copy">
        <p className="eyebrow">Director</p>
        <h3>{institution.director}</h3>
        <p>{institution.directorTitle}</p>
        <dl className="profile-details">
          <div>
            <dt>Qualifications</dt>
            <dd>Details to be supplied by the institute.</dd>
          </div>
          <div>
            <dt>Teaching experience</dt>
            <dd>Details to be supplied by the institute.</dd>
          </div>
          <div>
            <dt>Professional achievements</dt>
            <dd>Details to be supplied by the institute.</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
