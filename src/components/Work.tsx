import "./styles/Work.css";
import { config } from "../config";
import { Link } from "react-router-dom";

const Work = () => {
  const projects = config.projects;
  const displayProjects = [...projects, ...projects];

  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <div className="work-header-wrap">
          <div className="work-title-wrap">
            <h2>
              My <span>Work</span>
            </h2>
            <img
              src="/images/img-jerry.png"
              alt="Jerry"
              className="jerry-heading-img"
            />
          </div>
          <Link to="/myworks" className="see-all-header-btn" data-cursor="disable">
            See All Works →
          </Link>
        </div>

        {/* Infinite Scroll Marquee Track */}
        <div className="work-marquee-wrapper">
          <div className="work-marquee-track">
            {displayProjects.map((project, index) => (
              <div className="work-box-mini" key={`${project.id}-${index}`}>
                <div className="work-info">
                  <div className="work-title">
                    <h3>0{(index % projects.length) + 1}</h3>
                    <div className="work-title-details">
                      <h4>{project.title}</h4>
                      <p>{project.category}</p>
                    </div>
                  </div>
                  <div className="work-tech">
                    <span>{project.technologies}</span>
                  </div>
                </div>

                {/* Description Panel that expands on hover */}
                <div className="work-description-panel">
                  <p>{project.description}</p>
                  {(project as any).githubUrl && (
                    <a
                      href={(project as any).githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="work-repo-btn"
                      data-cursor="disable"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                      </svg>
                      Repository
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Work;
